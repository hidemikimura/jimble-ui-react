// 部品一覧: アラート・ダイアログ・ドロワー・メニュー・通知
import { useState } from 'react'
import {
  Alert,
  Button,
  Card,
  Dialog,
  Drawer,
  DropdownMenu,
  Field,
  Icon,
  Input,
  MenuItem,
  MenuSeparator,
  toast,
} from '@hidemikimura/jimble-ui-react'
import { chevronDown } from '@hidemikimura/jimble-ui-react/icons'
import { Link } from '../../router'

const STATUS_VARIANTS = ['info', 'success', 'warning', 'danger'] as const

export function AlertSection() {
  return (
    <Card className="section" id="sec-alert" header={<h3>アラート</h3>}>
      <div className="stack">
        {STATUS_VARIANTS.map((v) => (
          <Alert
            key={v}
            variant={v}
            dismissible
            title={`${v} の見出し`}
            actions={<Button size="sm">操作</Button>}
          >
            本文のテキストです。リンクは <Link href="/">このように</Link> 見えます。
          </Alert>
        ))}
      </div>
    </Card>
  )
}

type Overlay = 'dialog' | 'alertdialog' | 'drawer'

export function OverlaySection() {
  const [open, setOpen] = useState<Overlay | null>(null)
  // 1 度に開くのは 1 つだけ（閉じたら null に戻す）
  const control = (key: Overlay) => ({
    open: open === key,
    onOpenChange: (next: boolean) => setOpen(next ? key : null),
  })
  return (
    <Card className="section" id="sec-overlay" header={<h3>ダイアログ・メニュー・通知</h3>}>
      <div className="row">
        <Button onClick={() => setOpen('dialog')}>ダイアログ</Button>
        <Button onClick={() => setOpen('alertdialog')}>確認ダイアログ</Button>
        <Button onClick={() => setOpen('drawer')}>ドロワー（右）</Button>
        <DropdownMenu trigger={<Button suffix={<Icon icon={chevronDown} size="sm" />}>メニュー</Button>}>
          <MenuItem value="a">編集</MenuItem>
          <MenuItem value="b">複製</MenuItem>
          <MenuSeparator />
          <MenuItem value="c" disabled>
            無効な項目
          </MenuItem>
          <MenuItem value="d" variant="danger">
            削除
          </MenuItem>
        </DropdownMenu>
        {STATUS_VARIANTS.map((v) => (
          <Button key={v} size="sm" onClick={() => toast({ message: `${v} の通知です`, variant: v, title: v })}>
            通知: {v}
          </Button>
        ))}
      </div>
      <Dialog
        {...control('dialog')}
        title="ダイアログ"
        footer={
          <>
            <Button data-dialog-close>閉じる</Button>
            <Button variant="primary" data-dialog-close>
              OK
            </Button>
          </>
        }
      >
        ダイアログの面・見出し・フッターの見え方です。
      </Dialog>
      <Dialog
        {...control('alertdialog')}
        title="削除しますか？"
        alert
        footer={
          <>
            <Button data-dialog-close data-autofocus>
              戻る
            </Button>
            <Button variant="danger" data-dialog-close>
              削除する
            </Button>
          </>
        }
      >
        この操作は取り消せません。
      </Dialog>
      <Drawer
        {...control('drawer')}
        title="ドロワー"
        footer={
          <>
            <Button data-dialog-close>閉じる</Button>
            <Button variant="primary" data-dialog-close>
              保存
            </Button>
          </>
        }
      >
        右から出るパネルです。フォームや詳細に使います。
        <Field label="メモ">
          <Input />
        </Field>
      </Drawer>
    </Card>
  )
}
