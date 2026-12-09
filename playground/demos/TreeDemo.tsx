import { useState, type FormEvent } from 'react'
import { Badge, Button, Field, Icon } from '../../src'
import { documentText, folder } from '../../src/icons'
import { Tree, TreeItem } from '../../src'

export const title = 'Tree'

const ORG: Record<string, string[]> = { tokyo: ['営業部', '開発部', '総務部'], osaka: [] }

/** 開いたときに子を読み込む（lazy）。サーバーへの問い合わせの代わりに setTimeout を使う */
function LazyTree() {
  const [loaded, setLoaded] = useState<Record<string, string[]>>({})
  const handleExpand = (value: string) => {
    if (loaded[value]) return
    setTimeout(() => setLoaded((prev) => ({ ...prev, [value]: ORG[value] ?? [] })), 600)
  }
  const renderOffice = (value: string, label: string) => (
    <TreeItem label={label} value={value} lazy={!loaded[value]}>
      {loaded[value]?.map((name) => <TreeItem key={name} label={name} value={`${value}-${name}`} />)}
    </TreeItem>
  )
  return (
    <Tree aria-label="組織" onExpand={handleExpand}>
      {renderOffice('tokyo', '東京本社')}
      {renderOffice('osaka', '大阪支社')}
    </Tree>
  )
}

export default function TreeDemo() {
  const [single, setSingle] = useState<readonly string[]>(['sales'])
  const [submitted, setSubmitted] = useState('')
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(JSON.stringify(new FormData(event.currentTarget).getAll('category')))
  }
  const folderIcon = <Icon icon={folder} size="sm" />
  const fileIcon = <Icon icon={documentText} size="sm" />
  return (
    <>
      {/* 開閉だけの木（アイコンと件数つき、階層の線） */}
      <Tree aria-label="フォルダ" guides>
        <TreeItem label="契約書" defaultExpanded icon={folderIcon} end={<Badge size="sm">3</Badge>}>
          <TreeItem label="2026 年度" icon={folderIcon}>
            <TreeItem label="山田商店.pdf" icon={fileIcon} />
          </TreeItem>
          <TreeItem label="ひな形.docx" icon={fileIcon} />
        </TreeItem>
        <TreeItem label="請求書" icon={folderIcon}>
          <TreeItem label="10 月分.pdf" icon={fileIcon} />
        </TreeItem>
      </Tree>

      {/* 1 つを選ぶ（selection="single"・制御） */}
      <div className="pg-stack">
        <Tree aria-label="部署" selection="single" value={single} onValueChange={setSingle}>
          <TreeItem label="本社" value="hq" defaultExpanded>
            <TreeItem label="営業部" value="sales" />
            <TreeItem label="開発部" value="dev">
              <TreeItem label="フロントエンド" value="fe" />
              <TreeItem label="サーバー" value="be" />
            </TreeItem>
          </TreeItem>
          <TreeItem label="大阪支社" value="osaka" />
        </Tree>
        <output aria-live="polite">選択: {single.join(', ')}</output>
      </div>

      {/* チェックボックスで複数を選び、フォームで送る（selection="multiple"） */}
      <form className="pg-stack" onSubmit={handleSubmit} onReset={() => setSubmitted('')}>
        <Field label="表示するカテゴリ" hint="親を付けると、中のカテゴリがすべて付きます" required>
          <Tree name="category" selection="multiple" checkedValues="leaves" defaultValue={['veg']}>
            <TreeItem label="食品" value="food" defaultExpanded>
              <TreeItem label="野菜" value="veg" />
              <TreeItem label="果物" value="fruit">
                <TreeItem label="りんご" value="apple" />
                <TreeItem label="みかん" value="orange" />
              </TreeItem>
            </TreeItem>
            <TreeItem label="家電" value="appliance" />
          </Tree>
        </Field>
        <div className="pg-row">
          <Button type="submit" variant="primary">
            送信
          </Button>
          <Button type="reset">リセット</Button>
        </div>
        <output aria-live="polite">{submitted}</output>
      </form>

      {/* 開いたときに子を読み込む（lazy） */}
      <LazyTree />
    </>
  )
}
