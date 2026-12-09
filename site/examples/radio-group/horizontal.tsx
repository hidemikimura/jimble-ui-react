// title: 横並び（orientation）
import { Radio, RadioGroup } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <RadioGroup name="answer" aria-label="回答" orientation="horizontal">
      <Radio value="yes">はい</Radio>
      <Radio value="no">いいえ</Radio>
      <Radio value="unknown">わからない</Radio>
    </RadioGroup>
  )
}
