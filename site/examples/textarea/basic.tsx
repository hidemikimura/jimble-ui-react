// title: 基本と自動で伸びる高さ
import { Field, Stack, Textarea } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Stack gap={4}>
      <Field label="コメント" hint="Enter は改行です">
        <Textarea name="comment" rows={3} />
      </Field>
      <Field label="自動で伸びる（autosize）">
        <Textarea name="note" rows={2} autosize />
      </Field>
    </Stack>
  )
}
