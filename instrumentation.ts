/**
 * Node gives each address 500 ms or less to connect, then moves to the next one. A
 * lost packet is only resent after a second, so on an unstable network every address
 * fails and the wallpaper list cannot be fetched. This leaves time for resends.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return
  const { setDefaultAutoSelectFamilyAttemptTimeout } = await import('node:net')
  setDefaultAutoSelectFamilyAttemptTimeout(2500)
}
