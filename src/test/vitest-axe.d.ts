import 'vitest'

declare module 'vitest' {
  interface Assertion<T = unknown> {
    /** axe の結果に違反が無いこと（vitest-axe） */
    toHaveNoViolations(): T
  }
}
