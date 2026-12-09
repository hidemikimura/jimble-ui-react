// title: サーバー側のエラー（error）
import { Field, Input } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Field label="ユーザー名" error="このユーザー名はすでに使われています">
      <Input name="username" defaultValue="taro" />
    </Field>
  )
}
