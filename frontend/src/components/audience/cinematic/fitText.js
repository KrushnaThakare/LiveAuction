/**
 * Largest font size (in stage-width units) at which `length` characters fit `width`.
 * @param {number} advance average glyph width in em
 */
export function fitText(length, width, max, advance = 0.62) {
  return `${Math.min(max, width / (Math.max(1, length) * advance)).toFixed(2)}cqw`;
}
