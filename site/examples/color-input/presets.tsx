// title: 候補の色を差し替える
import { useState } from 'react'
import { ColorInput, Field, Stack } from '@hidemikimura/jimble-ui-react'

const STATUS_COLORS = ['#16a34a', '#d97706', '#dc2626', '#0284c7', '#6b7280']

export default function Example() {
  const [color, setColor] = useState('#16a34a')
  return (
    <Stack gap={2}>
      <Field label="ステータスの色">
        <ColorInput name="status" presets={STATUS_COLORS} value={color} onValueChange={setColor} />
      </Field>
      <output aria-live="polite">値: {color || '（未選択）'}</output>
    </Stack>
  )
}
