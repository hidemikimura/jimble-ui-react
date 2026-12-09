// title: 色を自由に決める
import type { CSSProperties } from 'react'
import { Badge, Stack } from '@hidemikimura/jimble-ui-react'

// 公開している CSS 変数（--jimble-badge-*）は、style か自分の CSS で渡す
const navy = {
  '--jimble-badge-bg': '#e0e7f3',
  '--jimble-badge-text': '#1b2a4a',
  '--jimble-badge-border': '#aab8d6',
} as CSSProperties
const khaki = {
  '--jimble-badge-bg': '#f1ecd6',
  '--jimble-badge-text': '#4a4220',
  '--jimble-badge-border': '#cdc08a',
} as CSSProperties

export default function Example() {
  return (
    <Stack direction="horizontal" gap={2} wrap>
      <Badge dot style={navy}>
        navy
      </Badge>
      <Badge dot style={khaki}>
        khaki
      </Badge>
      <Badge dot variant="danger">
        当日キャンセル
      </Badge>
    </Stack>
  )
}
