// title: 基本（field と組み合わせる）
import { ColorInput, Field, Stack } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Stack gap={4}>
      <Field label="テーマ色" hint="例: #4f46e5">
        <ColorInput name="theme" defaultValue="#4f46e5" />
      </Field>
      <Field label="ラベルの色">
        <ColorInput name="label" />
      </Field>
    </Stack>
  )
}
