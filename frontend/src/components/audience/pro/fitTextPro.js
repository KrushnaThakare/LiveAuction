/** Largest font size (stage-width units) at which `length` characters fit `width`. */
export function fitTextPro(length, width, max, advance = 0.62) {
  return `${Math.min(max, width / (Math.max(1, length) * advance)).toFixed(2)}cqw`;
}
