// title: 部分選択（indeterminate）
import { useState } from 'react'
import { Checkbox, Stack } from '@hidemikimura/jimble-ui-react'

const FRUITS = [
  { value: 'apple', label: 'りんご' },
  { value: 'orange', label: 'みかん' },
]

export default function Example() {
  const [selected, setSelected] = useState<readonly string[]>(['apple'])
  const all = selected.length === FRUITS.length
  const some = selected.length > 0 && !all
  return (
    <Stack gap={2}>
      {/* 一部だけ選ばれているときは indeterminate。親を押すと、すべて選ぶ / すべて外す */}
      <Checkbox
        checked={all}
        indeterminate={some}
        onChange={(checked) => setSelected(checked ? FRUITS.map((f) => f.value) : [])}
      >
        すべて選択
      </Checkbox>
      <div style={{ paddingLeft: '1.5rem' }}>
        <Stack gap={2}>
          {FRUITS.map((f) => (
            <Checkbox
              key={f.value}
              checked={selected.includes(f.value)}
              onChange={(checked) =>
                setSelected((prev) => (checked ? [...prev, f.value] : prev.filter((v) => v !== f.value)))
              }
            >
              {f.label}
            </Checkbox>
          ))}
        </Stack>
      </div>
    </Stack>
  )
}
