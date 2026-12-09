// title: 開いたときに子を読み込む（lazy）
import { useState } from 'react'
import { Tree, TreeItem } from '@hidemikimura/jimble-ui-react'

// サーバーへの問い合わせの代わり
const ORG: Record<string, string[]> = { tokyo: ['営業部', '開発部', '総務部'], osaka: [] }
const DELAY_MS = 600
const fetchChildren = (value: string) =>
  new Promise<string[]>((resolve) => setTimeout(() => resolve(ORG[value] ?? []), DELAY_MS))

const OFFICES = [
  { value: 'tokyo', label: '東京本社' },
  { value: 'osaka', label: '大阪支社' },
]

export default function Example() {
  // 読み込んだ子（まだ読み込んでいない項目は undefined）
  const [children, setChildren] = useState<Record<string, string[]>>({})

  const handleExpand = async (value: string) => {
    if (children[value]) return
    const names = await fetchChildren(value)
    setChildren((prev) => ({ ...prev, [value]: names }))
  }

  return (
    <Tree aria-label="組織" onExpand={handleExpand}>
      {OFFICES.map((office) => {
        const loaded = children[office.value]
        // 子が無いと分かったら lazy を外す
        return (
          <TreeItem key={office.value} label={office.label} value={office.value} lazy={!loaded}>
            {loaded?.map((name) => (
              <TreeItem key={name} label={name} value={`${office.value}/${name}`} />
            ))}
          </TreeItem>
        )
      })}
    </Tree>
  )
}
