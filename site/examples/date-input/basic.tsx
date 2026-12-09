// title: 基本（field と組み合わせる）
import { DateInput, Field, Stack } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Stack gap={4}>
      <Field label="開始日" hint="例: 2026/09/29（カレンダーからも選べます）">
        <DateInput name="start" />
      </Field>
      <Field label="締切日" required>
        <DateInput name="due" defaultValue="2026-09-29" />
      </Field>
    </Stack>
  )
}
