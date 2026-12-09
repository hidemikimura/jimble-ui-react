// title: フォームの送信とリセット
import { useState } from 'react'
import { Button, Field, Input, Stack } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  const [message, setMessage] = useState('')
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        setMessage('送信しました')
      }}
      onReset={() => setMessage('')}
    >
      <Stack gap={4}>
        <Field label="名前">
          <Input name="name" defaultValue="山田" />
        </Field>
        <Stack direction="horizontal" gap={2} align="center">
          <Button type="submit" variant="primary">
            送信
          </Button>
          <Button type="reset">リセット</Button>
          <output aria-live="polite">{message}</output>
        </Stack>
      </Stack>
    </form>
  )
}
