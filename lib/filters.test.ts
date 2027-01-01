import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import type { Wallpaper } from '@/types/next'
import { applyFilters, colorFamily, parseFilters } from './filters.ts'

const wp = (id: string, extra: Partial<Wallpaper> = {}): Wallpaper => ({
  id,
  url: `https://example.com/${id}`,
  thumbnail: `/wallpapers/600/${id}.webp`,
  preview: `/wallpapers/1600/${id}.webp`,
  bytes: 1,
  format: 'PNG',
  ...extra,
})

describe('parseFilters', () => {
  it('returns an empty object for empty params', () => {
    assert.deepEqual(parseFilters({}), {})
  })

  it('reads valid values', () => {
    assert.deepEqual(
      parseFilters({ color: 'teal', shape: 'ultrawide', size: '4k' }),
      {
        color: 'teal',
        shape: 'ultrawide',
        size: '4k',
      }
    )
  })

  it('ignores unknown values and keys', () => {
    assert.deepEqual(
      parseFilters({
        color: 'magenta',
        shape: 'square',
        size: '8k',
        page: '2',
      }),
      {}
    )
  })

  it('uses the first of repeated params', () => {
    assert.deepEqual(
      parseFilters({ color: ['blue', 'red'], size: ['bogus', '4k'] }),
      { color: 'blue' }
    )
  })

  it('ignores empty arrays and undefined', () => {
    assert.deepEqual(parseFilters({ color: [], shape: undefined }), {})
  })

  it('is case sensitive', () => {
    assert.deepEqual(parseFilters({ color: 'Red' }), {})
  })

  it('does not read inherited property names', () => {
    const params = Object.create({ color: 'red' })
    assert.deepEqual(parseFilters(params), {})
    assert.deepEqual(parseFilters({ constructor: 'x', toString: 'y' }), {})
  })
})

describe('colorFamily', () => {
  const cases: [string, string][] = [
    ['#b23a3a', 'red'],
    ['#c9783a', 'orange'],
    ['#e0c030', 'yellow'],
    ['#3fa34d', 'green'],
    ['#2aa8a0', 'teal'],
    ['#3f6fae', 'blue'],
    ['#7a58a6', 'purple'],
    ['#d0508c', 'pink'],
  ]
  for (const [hex, family] of cases) {
    it(`${hex} is ${family}`, () => assert.equal(colorFamily(hex), family))
  }

  it('wraps around the red hue', () => {
    assert.equal(colorFamily('#cc2244'), 'red')
  })

  it('rejects grays, near-black and near-white', () => {
    for (const hex of [
      '#808080',
      '#7a7e80',
      '#050505',
      '#101724',
      '#ffffff',
      '#f4f2f6',
    ]) {
      assert.equal(colorFamily(hex), undefined, hex)
    }
  })

  it('rejects dull browns, skin tones and beige', () => {
    for (const hex of ['#b57866', '#8b6a4a', '#d8c3a5', '#f0d0b8', '#4a3320']) {
      assert.equal(colorFamily(hex), undefined, hex)
    }
  })

  it('accepts hex without hash and rejects malformed input', () => {
    assert.equal(colorFamily('3f6fae'), 'blue')
    assert.equal(colorFamily('nope'), undefined)
    assert.equal(colorFamily(''), undefined)
  })
})

describe('applyFilters', () => {
  const all = [
    wp('a', { width: 3840, height: 2160, colors: ['#3f6fae', '#808080'] }),
    wp('b', { width: 3440, height: 1440, colors: ['#b23a3a'] }),
    wp('c', { width: 1920, height: 1080, colors: ['#3f6fae'] }),
    wp('d', { width: 2560, height: 3620, colors: ['#3fa34d'] }),
    wp('e'),
  ]
  const ids = (list: Wallpaper[]) => list.map((w) => w.id)

  it('returns everything without filters', () => {
    assert.deepEqual(ids(applyFilters(all, {})), ['a', 'b', 'c', 'd', 'e'])
  })

  it('filters by color if any color matches', () => {
    assert.deepEqual(ids(applyFilters(all, { color: 'blue' })), ['a', 'c'])
    assert.deepEqual(ids(applyFilters(all, { color: 'pink' })), [])
  })

  it('excludes wallpapers without colors', () => {
    assert.ok(!ids(applyFilters(all, { color: 'red' })).includes('e'))
  })

  it('handles shape boundaries', () => {
    const shaped = [
      wp('wide', { width: 2000, height: 1000 }),
      wp('almost', { width: 1999, height: 1000 }),
      wp('hd', { width: 1700, height: 1000 }),
      wp('narrow', { width: 1699, height: 1000 }),
      wp('square', { width: 1000, height: 1000 }),
      wp('tall', { width: 999, height: 1000 }),
    ]
    assert.deepEqual(ids(applyFilters(shaped, { shape: 'ultrawide' })), [
      'wide',
    ])
    assert.deepEqual(ids(applyFilters(shaped, { shape: 'widescreen' })), [
      'almost',
      'hd',
    ])
  })

  it('uses the longest side for size, including portrait', () => {
    assert.deepEqual(ids(applyFilters(all, { size: '4k' })), ['a'])
    assert.deepEqual(ids(applyFilters(all, { size: '1440p' })), ['a', 'b', 'd'])
    const tall = [
      wp('t', { width: 2160, height: 3840 }),
      wp('u', { width: 2159, height: 3839 }),
    ]
    assert.deepEqual(ids(applyFilters(tall, { size: '4k' })), ['t'])
  })

  it('never matches shape or size when dimensions are missing', () => {
    const missing = [wp('x'), wp('y', { width: 1920 })]
    assert.deepEqual(applyFilters(missing, { shape: 'widescreen' }), [])
    assert.deepEqual(applyFilters(missing, { size: '1440p' }), [])
  })

  it('combines filters with AND', () => {
    assert.deepEqual(ids(applyFilters(all, { color: 'blue', size: '4k' })), [
      'a',
    ])
    assert.deepEqual(
      ids(applyFilters(all, { color: 'blue', shape: 'ultrawide' })),
      []
    )
    assert.deepEqual(
      ids(applyFilters(all, { shape: 'widescreen', size: '1440p' })),
      ['a']
    )
  })

  it('keeps order and does not mutate the input', () => {
    const input = [all[3], all[0], all[1]]
    const snapshot = [...input]
    const out = applyFilters(input, { size: '1440p' })
    assert.deepEqual(ids(out), ['d', 'a', 'b'])
    assert.notEqual(out, input)
    assert.deepEqual(input, snapshot)
    assert.notEqual(applyFilters(input, {}), input)
  })
})
