// title: 基本（field と組み合わせる）
import { Field, Input } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Field label="お名前">
      <Input name="name" placeholder="山田 太郎" autoComplete="name" />
    </Field>
  )
}
