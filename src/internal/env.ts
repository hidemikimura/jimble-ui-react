/** 開発時だけ警告などを出す。利用者のバンドラーが process.env.NODE_ENV を置き換える */
export const DEV: boolean =
  typeof process === 'undefined' || process.env?.NODE_ENV !== 'production'

/** 開発時の警告（[jimble-ui] を付ける） */
export function warn(component: string, message: string): void {
  if (DEV) console.warn(`[jimble-ui] ${component}: ${message}`)
}
