// title: ラジオグループに使う
import { Field, Radio, RadioGroup } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Field label="プラン" hint="あとから変更できます" required>
      <RadioGroup name="plan" defaultValue="pro">
        <Radio value="free">無料</Radio>
        <Radio value="pro">Pro</Radio>
        <Radio value="ent">Enterprise</Radio>
      </RadioGroup>
    </Field>
  )
}
