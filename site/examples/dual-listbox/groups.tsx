// title: グループ分け（group・searchGroup）
import { DualListbox, Field, type DualListboxItem } from '@hidemikimura/jimble-ui-react'

const TAGS: DualListboxItem[] = [
  { value: 'header-1', label: 'GA タグ', group: 'header 要素' },
  { value: 'body-1', label: 'test', group: 'body 要素' },
  { value: 'header-2', label: '検証タグ', group: 'header 要素' },
  { value: 'body-2', label: 'all_lp', group: 'body 要素' },
  { value: 'body-3', label: 'all_confirm', group: 'body 要素' },
  { value: 'other', label: '共通タグ（グループなし）' },
]

export default function Example() {
  return (
    <Field label="配信するタグ" hint="「header」や「body」と入力すると、そのグループの項目が絞り込まれます">
      <DualListbox name="grouped_tags" options={TAGS} searchGroup defaultValue={['body-1']} />
    </Field>
  )
}
