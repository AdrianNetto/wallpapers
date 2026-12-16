/** True for a plain key press that is not meant for a text field. */
export function isShortcut(event: KeyboardEvent) {
  if (event.defaultPrevented || event.repeat) return false
  if (event.altKey || event.ctrlKey || event.metaKey) return false
  return !(event.target instanceof HTMLInputElement)
}
