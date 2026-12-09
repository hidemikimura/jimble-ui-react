// title: 基本
import { Radio, RadioGroup } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <RadioGroup name="size" aria-label="サイズ" defaultValue="m">
      <Radio value="s">S</Radio>
      <Radio value="m">M</Radio>
      <Radio value="l">L</Radio>
      <Radio value="xl" disabled>
        XL（在庫なし）
      </Radio>
    </RadioGroup>
  )
}
