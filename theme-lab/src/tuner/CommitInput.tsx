// 確定（フォーカスが外れる・Enter）したときだけ知らせる入力欄（元の jimble-input の change と同じ）。
// 外から値が変わったら（モードの切り替え・取り消し）、表示もそれに合わせる。
import { useState, type KeyboardEvent } from 'react'
import { Input, type InputProps } from '@hidemikimura/jimble-ui-react'

/** IME で変換中の Enter（keyCode 229） */
const IME_KEY_CODE = 229

export interface CommitInputProps extends Omit<InputProps, 'value' | 'defaultValue' | 'onValueChange'> {
  value: string
  onCommit: (value: string) => void
}

export function CommitInput({ value, onCommit, onBlur, onKeyDown, ...rest }: CommitInputProps) {
  const [text, setText] = useState(value)
  const [synced, setSynced] = useState(value)
  if (value !== synced) {
    setSynced(value)
    setText(value)
  }
  const commit = () => {
    if (text !== value) onCommit(text)
  }
  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e)
    if (e.key === 'Enter' && !e.nativeEvent.isComposing && e.keyCode !== IME_KEY_CODE) commit()
  }
  return (
    <Input
      {...rest}
      value={text}
      onValueChange={setText}
      onBlur={(e) => {
        onBlur?.(e)
        commit()
      }}
      onKeyDown={handleKeyDown}
    />
  )
}
