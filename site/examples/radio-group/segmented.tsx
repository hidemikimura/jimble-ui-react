// title: 区切った見た目（appearance="segmented"。表示の切り替えなど）
import { useState } from 'react'
import { Field, Radio, RadioGroup, Stack, toast } from '@hidemikimura/jimble-ui-react'

const VIEW_LABELS: Record<string, string> = { list: '一覧', card: 'カード', calendar: 'カレンダー' }

export default function Example() {
  const [view, setView] = useState('list')
  return (
    <Stack gap={4}>
      <RadioGroup
        appearance="segmented"
        aria-label="表示"
        name="view"
        value={view}
        onValueChange={(next) => {
          setView(next)
          toast('表示: ' + (VIEW_LABELS[next] ?? next))
        }}
      >
        <Radio value="list">一覧</Radio>
        <Radio value="card">カード</Radio>
        <Radio value="calendar">カレンダー</Radio>
      </RadioGroup>
      <Field label="集計の単位">
        <RadioGroup appearance="segmented" name="unit" defaultValue="week" size="sm">
          <Radio value="day">日</Radio>
          <Radio value="week">週</Radio>
          <Radio value="month">月</Radio>
        </RadioGroup>
      </Field>
    </Stack>
  )
}
