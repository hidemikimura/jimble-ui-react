// title: 済の段階を選んで戻る（navigable。value はアプリが変える）
import { useState } from 'react'
import { Step, Stepper } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  const [step, setStep] = useState('date')
  return (
    <Stepper label="予約の登録（戻れる）" value={step} navigable onStepChange={setStep}>
      <Step value="shop">店舗</Step>
      <Step value="plan">プラン</Step>
      <Step value="date">日時</Step>
      <Step value="confirm">確認</Step>
    </Stepper>
  )
}
