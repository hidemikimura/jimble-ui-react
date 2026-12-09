import { useState } from 'react'
import { Stack } from '../../src'
import { Tag, TagGroup } from '../../src'

export const title = 'Tag'

const FILTERS = [
  { value: 'status:open', label: '状態: 受付中' },
  { value: 'area:tokyo', label: '地域: 東京' },
  { value: 'rank:vip', label: 'ランク: VIP' },
]

function Filters() {
  const [items, setItems] = useState(FILTERS)
  const [log, setLog] = useState('')
  return (
    <Stack gap={2}>
      <TagGroup label="絞り込みの条件">
        {items.map((item) => (
          <Tag
            key={item.value}
            removable
            value={item.value}
            onRemove={(v) => {
              setItems((prev) => prev.filter((i) => i.value !== v))
              setLog(`条件「${v}」を外しました`)
            }}
          >
            {item.label}
          </Tag>
        ))}
      </TagGroup>
      <p role="status" style={{ margin: 0, fontSize: '0.875rem' }}>
        {log}
      </p>
    </Stack>
  )
}

export default function TagDemo() {
  return (
    <div className="pg-stack">
      <Stack gap={3}>
        <TagGroup label="付けたラベル">
          <Tag>請求書</Tag>
          <Tag>要確認</Tag>
          <Tag>2026年度</Tag>
        </TagGroup>
        <TagGroup label="付けたラベル（小）">
          <Tag size="sm">請求書</Tag>
          <Tag size="sm" removable>
            要確認
          </Tag>
        </TagGroup>
      </Stack>
      <Filters />
    </div>
  )
}
