// title: 縦・誤りのある段階（error）
import { Step, Stepper } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Stepper label="予約の登録（縦）" value="date" orientation="vertical" size="sm">
      <Step value="shop" description="渋谷店">
        店舗
      </Step>
      <Step value="plan" error description="人数の上限を超えています">
        プラン
      </Step>
      <Step value="date">日時</Step>
      <Step value="confirm">確認</Step>
    </Stepper>
  )
}
