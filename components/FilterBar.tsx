import Link from 'next/link'
import { COLORS, SHAPES, SIZES } from '@/lib/filters'
import type { Filters } from '@/lib/filters'

type Option = { id: string; label: string }

function TextGroup({
  name,
  options,
  active,
  hrefFor,
}: {
  name: string
  options: readonly Option[]
  active?: string
  hrefFor: (id: string | undefined) => string
}) {
  return (
    <div className="filter-group">
      <span id={`filter-${name}`} className="label">
        {name}
      </span>
      <ul aria-labelledby={`filter-${name}`} className="filter-list">
        {options.map((option) => {
          const current = option.id === active
          return (
            <li key={option.id}>
              <Link
                href={hrefFor(current ? undefined : option.id)}
                aria-current={current ? 'true' : undefined}
                className="filter-option"
              >
                {option.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default function FilterBar({
  filters,
  href,
}: {
  filters: Filters
  href: (filters: Filters) => string
}) {
  const hasFilters = Boolean(filters.color || filters.shape || filters.size)

  return (
    <nav aria-label="Filters" className="filter-bar">
      <div className="filter-group">
        <span id="filter-Color" className="label">
          Color
        </span>
        <ul aria-labelledby="filter-Color" className="filter-list">
          {COLORS.map((color) => {
            const current = color.id === filters.color
            return (
              <li key={color.id}>
                <Link
                  href={href({
                    ...filters,
                    color: current ? undefined : color.id,
                  })}
                  title={color.label}
                  aria-label={color.label}
                  aria-current={current ? 'true' : undefined}
                  className="filter-swatch"
                >
                  <span style={{ backgroundColor: color.hex }} />
                </Link>
              </li>
            )
          })}
        </ul>
      </div>

      <TextGroup
        name="Shape"
        options={SHAPES}
        active={filters.shape}
        hrefFor={(id) => href({ ...filters, shape: id as Filters['shape'] })}
      />

      <TextGroup
        name="Size"
        options={SIZES}
        active={filters.size}
        hrefFor={(id) => href({ ...filters, size: id as Filters['size'] })}
      />

      {hasFilters && (
        <Link href={href({})} className="filter-clear">
          Clear filters
        </Link>
      )}
    </nav>
  )
}
