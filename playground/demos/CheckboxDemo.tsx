import { useState } from 'react'
import { Checkbox } from '../../src'

export const title = 'Checkbox'

const FRUITS = ['りんご', 'みかん'] as const

/** 「すべて選択」の親（部分選択 indeterminate）の例 */
function SelectAll() {
  const [selected, setSelected] = useState<readonly string[]>(['りんご'])
  const all = selected.length === FRUITS.length
  const some = selected.length > 0 && !all
  return (
    <div className="pg-stack">
      <Checkbox checked={all} indeterminate={some} onChange={(next) => setSelected(next ? [...FRUITS] : [])}>
        すべて選択
      </Checkbox>
      <div className="pg-stack" style={{ paddingLeft: '1.5rem' }}>
        {FRUITS.map((fruit) => (
          <Checkbox
            key={fruit}
            checked={selected.includes(fruit)}
            onChange={(next) =>
              setSelected((current) => (next ? [...current, fruit] : current.filter((f) => f !== fruit)))
            }
          >
            {fruit}
          </Checkbox>
        ))}
      </div>
    </div>
  )
}

export default function CheckboxDemo() {
  return (
    <>
      <h3>基本</h3>
      <div className="pg-stack">
        <Checkbox name="agree" required>
          利用規約に同意する
        </Checkbox>
        <Checkbox name="news" defaultChecked>
          お知らせを受け取る
        </Checkbox>
        <Checkbox name="off" disabled>
          選べない項目
        </Checkbox>
      </div>
      <h3>部分選択（indeterminate）</h3>
      <SelectAll />
      <h3>サイズ</h3>
      <div className="pg-row">
        <Checkbox size="sm">小</Checkbox>
        <Checkbox size="md">中</Checkbox>
        <Checkbox size="lg">大</Checkbox>
      </div>
    </>
  )
}
