// title: 絞り込みの条件を外す
import { useState } from 'react'
import { Stack, Tag, TagGroup } from '@hidemikimura/jimble-ui-react'

const INITIAL_FILTERS = [
  { value: 'status:open', label: '状態: 受付中' },
  { value: 'area:tokyo', label: '地域: 東京' },
  { value: 'rank:vip', label: 'ランク: VIP' },
]

export default function Example() {
  const [filters, setFilters] = useState(INITIAL_FILTERS)
  const [message, setMessage] = useState('')

  // 一覧から外すと、タグが消える（フォーカスは隣のタグの×か、群に移る）
  const remove = (value: string) => {
    setFilters((current) => current.filter((f) => f.value !== value))
    setMessage(`条件「${value}」を外しました`)
  }

  return (
    <Stack gap={2}>
      <TagGroup label="絞り込みの条件">
        {filters.map((f) => (
          <Tag key={f.value} removable value={f.value} onRemove={remove}>
            {f.label}
          </Tag>
        ))}
      </TagGroup>
      <p role="status" style={{ margin: 0, fontSize: '0.875rem' }}>
        {message}
      </p>
    </Stack>
  )
}
