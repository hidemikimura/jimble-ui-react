// title: ラベルとヒント
import { Field, Input } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Field label="メールアドレス" hint="社用アドレスを入力してください">
      <Input type="email" name="email" autoComplete="email" />
    </Field>
  )
}
