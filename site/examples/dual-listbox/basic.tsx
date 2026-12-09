// title: 基本（左に未選択、右に選択済み）
import { DualListbox, Field, type DualListboxItem } from '@hidemikimura/jimble-ui-react'

const TAGS: DualListboxItem[] = [
  { value: 'ga', label: 'GA タグ - header 要素の最初に追加', keywords: 'じーえー' },
  { value: 'test', label: 'test - body 要素の最初に追加' },
  { value: 'verify', label: '検証タグ - header 要素の最初に追加' },
  { value: 'cv', label: 'AdConnect CV タグ - header 要素の最初に追加' },
  { value: 'lp', label: 'all_lp - body 要素の最初に追加' },
  { value: 'confirm', label: 'all_confirm - body 要素の最後に追加' },
  { value: 'upsell', label: 'all_upsell - header 要素の最初に追加' },
  { value: 'complete', label: 'all_complete - 停止中', disabled: true },
]

export default function Example() {
  return (
    <Field label="タグ選択" hint="行をクリックして選び、「追加」「削除」で移します">
      <DualListbox name="tags" options={TAGS} defaultValue={['ga', 'test']} />
    </Field>
  )
}
