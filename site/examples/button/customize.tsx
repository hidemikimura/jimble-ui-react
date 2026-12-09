// title: カスタマイズ（CSS 変数と classNames）
import type { CSSProperties } from 'react'
import { Button, Stack } from '@hidemikimura/jimble-ui-react'

// 公開している CSS 変数（--jimble-button-*）は、style か自分の CSS で渡す
const pill = {
  '--jimble-button-radius': '9999px',
  '--jimble-button-bg': '#0f766e',
  '--jimble-button-bg-hover': '#115e59',
} as CSSProperties

export default function Example() {
  return (
    <Stack direction="horizontal" gap={2} wrap>
      {/* 内部の要素には classNames でクラスを足す（元の ::part() の代わり） */}
      <style>{'.wide-label { letter-spacing: 0.15em; }'}</style>
      <Button variant="primary" style={pill}>
        丸いボタン
      </Button>
      <Button classNames={{ label: 'wide-label' }}>字間を広げる</Button>
    </Stack>
  )
}
