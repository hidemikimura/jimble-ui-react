/** クラス名をつなぐ。falsy は捨てる */
export function cx(...values: (string | false | null | undefined)[]): string {
  return values.filter(Boolean).join(' ')
}
