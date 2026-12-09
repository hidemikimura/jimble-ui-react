import { useState } from 'react'
import { Button } from '../../src'
import { Drawer, type DrawerPlacement } from '../../src'

export const title = 'Drawer'

export default function DrawerDemo() {
  const [open, setOpen] = useState<'basic' | 'filter' | DrawerPlacement | null>(null)
  const props = (key: NonNullable<typeof open>) => ({
    open: open === key,
    onOpenChange: (next: boolean) => setOpen(next ? key : null),
  })

  return (
    <>
      <div className="pg-row">
        <Button variant="primary" onClick={() => setOpen('basic')}>
          詳細を開く
        </Button>
        <Button onClick={() => setOpen('filter')}>絞り込み</Button>
        <Button onClick={() => setOpen('top')}>上から</Button>
        <Button onClick={() => setOpen('bottom')}>下から（ボトムシート）</Button>
      </div>

      {/* 基本（右から出るサイドモーダル） */}
      <Drawer {...props('basic')} title="注文 #1024" footer={<Button data-dialog-close>閉じる</Button>}>
        <dl className="pg-stack">
          <div>
            <dt>顧客</dt>
            <dd>株式会社サンプル</dd>
          </div>
          <div>
            <dt>金額</dt>
            <dd>¥128,000</dd>
          </div>
          <div>
            <dt>状態</dt>
            <dd>出荷済み</dd>
          </div>
        </dl>
      </Drawer>

      {/* 絞り込みフォーム（左から出る・フッターに操作） */}
      <Drawer
        {...props('filter')}
        title="絞り込み"
        placement="start"
        size="sm"
        footer={
          <>
            <Button data-dialog-close>キャンセル</Button>
            <Button variant="primary" data-dialog-close>
              適用
            </Button>
          </>
        }
      >
        <form className="pg-stack" onSubmit={(e) => e.preventDefault()}>
          <label className="pg-stack">
            キーワード
            <input name="q" autoComplete="off" />
          </label>
          <label className="pg-stack">
            状態
            <select name="status" defaultValue="">
              <option value="">すべて</option>
              <option value="open">未対応</option>
              <option value="done">完了</option>
            </select>
          </label>
        </form>
      </Drawer>

      {/* 出る位置（placement） */}
      <Drawer {...props('top')} title="お知らせ" placement="top" footer={<Button data-dialog-close>閉じる</Button>}>
        メンテナンスのため、今夜 0:00〜2:00 は一部の機能をご利用いただけません。
      </Drawer>
      <Drawer {...props('bottom')} title="共有" placement="bottom">
        <div className="pg-row">
          <Button data-dialog-close>リンクをコピー</Button>
          <Button data-dialog-close>メールで送る</Button>
        </div>
      </Drawer>
    </>
  )
}
