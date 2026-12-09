import { useState, type FormEvent } from 'react'
import { Button } from '../../src'
import { Dialog } from '../../src'
import { toast } from '../../src'

export const title = 'Dialog'

// 通知は ToastDemo が置いた <Toaster /> に出る（遊び場は全デモを 1 ページに描画する）
export default function DialogDemo() {
  const [basic, setBasic] = useState(false)
  const [alert, setAlert] = useState(false)
  const [form, setForm] = useState(false)

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setForm(false)
    toast({ message: '招待を送りました', variant: 'success' })
  }

  return (
    <>
      <div className="pg-row">
        <Button variant="primary" onClick={() => setBasic(true)}>
          ダイアログを開く
        </Button>
        <Button variant="danger" onClick={() => setAlert(true)}>
          削除する
        </Button>
        <Button onClick={() => setForm(true)}>メンバーを招待</Button>
      </div>

      {/* 基本（Esc・背景クリック・閉じるボタンで閉じる） */}
      <Dialog
        open={basic}
        onOpenChange={setBasic}
        title="設定を保存しますか？"
        footer={
          <>
            <Button data-dialog-close>キャンセル</Button>
            <Button variant="primary" data-dialog-close>
              保存
            </Button>
          </>
        }
      >
        変更内容は、同じワークスペースのメンバーにも反映されます。
      </Dialog>

      {/* 確認ダイアログ（alert）— 破壊的な操作は「キャンセル」に data-autofocus */}
      <Dialog
        open={alert}
        onOpenChange={setAlert}
        alert
        size="sm"
        title="この注文を削除しますか？"
        footer={
          <>
            <Button data-autofocus data-dialog-close>
              キャンセル
            </Button>
            <Button
              variant="danger"
              data-dialog-close
              onClick={() => toast({ message: '注文を削除しました', variant: 'success' })}
            >
              削除する
            </Button>
          </>
        }
      >
        削除すると元に戻せません。
      </Dialog>

      {/* フォーム入りのダイアログ（最初の入力欄に data-autofocus） */}
      <Dialog
        open={form}
        onOpenChange={setForm}
        title="メンバーを招待"
        footer={
          <>
            <Button data-dialog-close>キャンセル</Button>
            <Button type="submit" form="pg-invite-form" variant="primary">
              送信
            </Button>
          </>
        }
      >
        <form id="pg-invite-form" className="pg-stack" onSubmit={submit}>
          <label className="pg-stack">
            メールアドレス
            <input type="email" name="email" autoComplete="email" required data-autofocus />
          </label>
        </form>
      </Dialog>
    </>
  )
}
