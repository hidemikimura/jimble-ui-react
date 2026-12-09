// title: 縦に並べる（フォームの項目）と、横に並べる（ボタン）
import { Button, Field, Input, Stack } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Stack gap={4}>
      <Field label="氏名">
        <Input name="name" autoComplete="name" />
      </Field>
      <Field label="メールアドレス">
        <Input name="email" type="email" autoComplete="email" />
      </Field>
      <Stack direction="horizontal" gap={2} justify="end">
        <Button>取り消す</Button>
        <Button variant="primary">保存</Button>
      </Stack>
    </Stack>
  )
}
