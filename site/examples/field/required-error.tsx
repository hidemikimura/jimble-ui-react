// title: 必須とエラー（送信すると検証メッセージが出る）
import { Button, Field, Input, Stack } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <form onSubmit={(e) => e.preventDefault()}>
      <Stack gap={4}>
        <Field label="お名前" required>
          <Input name="name" autoComplete="name" />
        </Field>
        <Field label="メールアドレス" required hint="例: taro@example.com">
          <Input type="email" name="email" autoComplete="email" />
        </Field>
        <div>
          <Button type="submit" variant="primary">
            送信
          </Button>
        </div>
      </Stack>
    </form>
  )
}
