import { useState, type CSSProperties, type FormEvent } from 'react'
import { Button, Field } from '../../src'
import { DualListbox, type DualListboxItem } from '../../src'

export const title = 'DualListbox'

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
const ROLES: DualListboxItem[] = [
  { value: 'admin', label: '管理者' },
  { value: 'editor', label: '編集者' },
  { value: 'viewer', label: '閲覧者' },
  { value: 'billing', label: '請求担当' },
]
const CHANNELS: DualListboxItem[] = [
  { value: 'mail', label: 'メール' },
  { value: 'slack', label: 'Slack' },
  { value: 'teams', label: 'Teams' },
  { value: 'sms', label: 'SMS' },
  { value: 'push', label: 'プッシュ通知' },
]
const GROUPED: DualListboxItem[] = [
  { value: 'header-1', label: 'GA タグ', group: 'header 要素' },
  { value: 'body-1', label: 'test', group: 'body 要素' },
  { value: 'header-2', label: '検証タグ', group: 'header 要素' },
  { value: 'body-2', label: 'all_lp', group: 'body 要素' },
  { value: 'body-3', label: 'all_confirm', group: 'body 要素' },
  { value: 'other', label: '共通タグ（グループなし）' },
]
const COLUMNS: DualListboxItem[] = [
  { value: 'id', label: 'ID' },
  { value: 'name', label: '名前' },
  { value: 'email', label: 'メールアドレス' },
  { value: 'status', label: '状態' },
  { value: 'created', label: '登録日' },
  { value: 'plan', label: 'プラン' },
]

export default function DualListboxDemo() {
  const [submitted, setSubmitted] = useState('')
  const [columns, setColumns] = useState<readonly string[]>(['name', 'email', 'status'])
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(JSON.stringify(new FormData(event.currentTarget).getAll('roles')))
  }
  return (
    <>
      {/* 基本（左に未選択、右に選択済み） */}
      <Field label="タグ選択" hint="行をクリックして選び、「追加」「削除」で移します">
        <DualListbox name="tags" options={TAGS} defaultValue={['ga', 'test']} />
      </Field>

      {/* フォームの送信とリセット */}
      <form className="pg-stack" onSubmit={handleSubmit} onReset={() => setSubmitted('')}>
        <Field label="付与する権限" required>
          <DualListbox
            name="roles"
            options={ROLES}
            defaultValue={['viewer']}
            style={{ '--jimble-dual-listbox-height': '10rem' } as CSSProperties}
          />
        </Field>
        <div className="pg-row">
          <Button type="submit" variant="primary">
            送信
          </Button>
          <Button type="reset">リセット</Button>
        </div>
        <output aria-live="polite">{submitted}</output>
      </form>

      {/* 見出し・すべて移す・上限 */}
      <Field label="通知先" hint="最大 3 件まで選べます">
        <DualListbox
          name="channels"
          options={CHANNELS}
          availableLabel="通知できる先"
          selectedLabel="通知する先"
          moveAll
          maxItems={3}
        />
      </Field>

      {/* グループ分け（group・searchGroup） */}
      <Field label="配信するタグ" hint="「header」や「body」と入力すると、そのグループの項目が絞り込まれます">
        <DualListbox name="grouped_tags" options={GROUPED} searchGroup defaultValue={['body-1']} />
      </Field>

      {/* 並べ替え（reorderable・制御） */}
      <div className="pg-stack">
        <Field label="表示する列と順番" hint="右の一覧で、ドラッグ・Alt + ↑↓・「上へ」「下へ」ボタンで順番を変えられます">
          <DualListbox
            name="columns"
            options={COLUMNS}
            reorderable
            availableLabel="使える列"
            selectedLabel="表示する列（この順）"
            value={columns}
            onValueChange={setColumns}
          />
        </Field>
        <output aria-live="polite">{columns.join(' → ')}</output>
      </div>
    </>
  )
}
