import type { IconDef } from '../icons/types'

/**
 * 部品の内部でアイコンを描く。装飾扱い（aria-hidden）。大きさは className（jb:size-4 など）で決める。
 * body は同梱の静的な SVG 文字列だけ（利用者の入力は入らない）。
 */
export function renderIcon(icon: IconDef, className = 'jb:size-5') {
  return (
    <svg
      className={className}
      viewBox={icon.viewBox}
      fill={icon.fill}
      aria-hidden="true"
      focusable="false"
      dangerouslySetInnerHTML={{ __html: icon.body }}
    />
  )
}
