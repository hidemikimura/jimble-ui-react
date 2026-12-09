// title: 基本（value より前は済、value は現在、後は未）
import { Step, Stepper } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Stepper label="予約の登録" value="plan">
      <Step value="shop" description="渋谷店">
        店舗
      </Step>
      <Step value="plan" description="カット 60 分">
        プラン
      </Step>
      <Step value="date">日時</Step>
      <Step value="customer">顧客</Step>
      <Step value="confirm">確認</Step>
    </Stepper>
  )
}
