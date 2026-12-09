import { useState } from 'react'
import { Step, Stepper } from '../../src'

export const title = 'Stepper'

export default function StepperDemo() {
  const [value, setValue] = useState('date')
  return (
    <div className="pg-stack" style={{ maxWidth: 720 }}>
      {/* 基本（value より前は済、value は現在、後は未） */}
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
      {/* 済の段階を選んで戻る（navigable。value はアプリが変える） */}
      <Stepper label="予約の登録（戻れる）" value={value} navigable onStepChange={setValue}>
        <Step value="shop">店舗</Step>
        <Step value="plan">プラン</Step>
        <Step value="date">日時</Step>
        <Step value="confirm">確認</Step>
      </Stepper>
      {/* 縦・誤りのある段階（error） */}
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
    </div>
  )
}
