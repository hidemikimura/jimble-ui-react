// title: カスタマイズ（CSS 変数）
import type { CSSProperties } from 'react'
import { Input } from '@hidemikimura/jimble-ui-react'

// 公開している CSS 変数（--jimble-input-*）は、style か自分の CSS で渡す（className・style は枠に付く）
const compact = {
  '--jimble-input-width': '12rem',
  '--jimble-input-radius': '9999px',
  '--jimble-input-ring-focus': '#0f766e',
} as CSSProperties

export default function Example() {
  return <Input style={compact} aria-label="狭くて丸い入力欄" placeholder="狭くて丸い" />
}
