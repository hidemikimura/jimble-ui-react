// 色の選択。選んでいる途中は手元で持ち、確定したときだけ知らせる（元の jimble-color-input の change と同じ）。
// 外から値が変わったら（モードの切り替え・取り消し）、表示もそれに合わせる。
import { useState } from 'react'
import { ColorInput, type ColorInputProps } from '@hidemikimura/jimble-ui-react'

export interface ColorPickerProps
  extends Omit<ColorInputProps, 'value' | 'defaultValue' | 'onValueChange' | 'onValueCommit'> {
  value: string
  onCommit: (value: string) => void
}

export function ColorPicker({ value, onCommit, ...rest }: ColorPickerProps) {
  const [picked, setPicked] = useState(value)
  const [synced, setSynced] = useState(value)
  if (value !== synced) {
    setSynced(value)
    setPicked(value)
  }
  return <ColorInput {...rest} value={picked} onValueChange={setPicked} onValueCommit={onCommit} />
}
