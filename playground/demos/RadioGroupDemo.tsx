import { useState } from 'react'
import { Field } from '../../src'
import { Radio, RadioGroup } from '../../src'

export const title = 'RadioGroup'

export default function RadioGroupDemo() {
  const [view, setView] = useState('list')
  return (
    <>
      <h3>基本</h3>
      <RadioGroup name="size" aria-label="サイズ" defaultValue="m">
        <Radio value="s">S</Radio>
        <Radio value="m">M</Radio>
        <Radio value="l">L</Radio>
        <Radio value="xl" disabled>
          XL（在庫なし）
        </Radio>
      </RadioGroup>

      <h3>横並び（orientation）</h3>
      <RadioGroup name="answer" aria-label="回答" orientation="horizontal">
        <Radio value="yes">はい</Radio>
        <Radio value="no">いいえ</Radio>
        <Radio value="unknown">わからない</Radio>
      </RadioGroup>

      <h3>区切った見た目（appearance="segmented"。表示の切り替えなど）</h3>
      <div className="pg-stack">
        <RadioGroup appearance="segmented" aria-label="表示" name="view" value={view} onValueChange={setView}>
          <Radio value="list">一覧</Radio>
          <Radio value="card">カード</Radio>
          <Radio value="calendar">カレンダー</Radio>
        </RadioGroup>
        <p>表示: {view}</p>
        <Field label="集計の単位">
          <RadioGroup appearance="segmented" name="unit" defaultValue="week" size="sm">
            <Radio value="day">日</Radio>
            <Radio value="week">週</Radio>
            <Radio value="month">月</Radio>
          </RadioGroup>
        </Field>
      </div>
    </>
  )
}
