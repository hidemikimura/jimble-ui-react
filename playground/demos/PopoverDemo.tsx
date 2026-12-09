import { useState, type CSSProperties, type FormEvent } from 'react'
import { Button, Checkbox, Field, Icon, Option, Select, toast } from '../../src'
import { commandLine, funnel } from '../../src/icons'
import { Popover } from '../../src'

export const title = 'Popover'

export default function PopoverDemo() {
  const [filterOpen, setFilterOpen] = useState(false)
  const handleFilter = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    toast('条件を適用しました')
    setFilterOpen(false)
  }
  return (
    <div className="pg-row">
      {/* その場で確認する（data-popover-close で閉じる） */}
      <Popover heading="この下書きを削除しますか？" placement="bottom-end" trigger={<Button variant="danger">削除</Button>}>
        <div className="pg-stack">
          <p style={{ margin: 0 }}>削除した下書きは、元に戻せません。</p>
          <div className="pg-row" style={{ justifyContent: 'flex-end' }}>
            <Button data-popover-close data-autofocus>
              キャンセル
            </Button>
            <Button variant="danger" data-popover-close onClick={() => toast.success('下書きを削除しました')}>
              削除する
            </Button>
          </div>
        </div>
      </Popover>
      {/* 絞り込みの条件（中にセレクトやチェックボックスを置ける。制御の open） */}
      <Popover
        heading="絞り込み"
        open={filterOpen}
        onOpenChange={setFilterOpen}
        trigger={<Button prefix={<Icon icon={funnel} size="sm" />}>絞り込み</Button>}
      >
        <form onSubmit={handleFilter} className="pg-stack">
          <Field label="状態">
            <Select name="status" defaultValue="all">
              <Option value="all">すべて</Option>
              <Option value="new">新規</Option>
              <Option value="shipped">発送済み</Option>
            </Select>
          </Field>
          <Checkbox name="mine">自分の担当だけ</Checkbox>
          <div className="pg-row" style={{ justifyContent: 'flex-end' }}>
            <Button type="reset">リセット</Button>
            <Button type="submit" variant="primary">
              適用
            </Button>
          </div>
        </form>
      </Popover>
      {/* 見出しのない補足（label で名前を付ける） */}
      <Popover
        label="キーボードの操作"
        style={{ '--jimble-popover-width': '16rem' } as CSSProperties}
        trigger={
          <Button variant="ghost" prefix={<Icon icon={commandLine} size="sm" />}>
            ショートカット
          </Button>
        }
      >
        <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '0.5rem 1rem' }}>
          <dt>保存</dt>
          <dd style={{ margin: 0 }}>Ctrl + S</dd>
          <dt>検索</dt>
          <dd style={{ margin: 0 }}>Ctrl + K</dd>
          <dt>閉じる</dt>
          <dd style={{ margin: 0 }}>Esc</dd>
        </dl>
      </Popover>
    </div>
  )
}
