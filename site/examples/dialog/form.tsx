// title: フォーム入りのダイアログ（最初の入力欄に data-autofocus）
import { useId, useState } from 'react'
import { Button, Dialog, Field, Input, toast } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  const [open, setOpen] = useState(false)
  const formId = useId()
  return (
    <>
      <Button onClick={() => setOpen(true)}>メンバーを招待</Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="メンバーを招待"
        footer={
          <>
            <Button data-dialog-close>キャンセル</Button>
            {/* フッターはフォームの外なので、form 属性でフォームと結び付ける */}
            <Button type="submit" form={formId} variant="primary">
              送信
            </Button>
          </>
        }
      >
        <form
          id={formId}
          onSubmit={(e) => {
            e.preventDefault()
            setOpen(false)
            toast({ message: '招待を送りました', variant: 'success' })
          }}
        >
          <Field label="メールアドレス" required>
            <Input type="email" name="email" autoComplete="email" data-autofocus />
          </Field>
        </form>
      </Dialog>
    </>
  )
}
