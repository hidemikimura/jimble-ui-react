// title: 絞り込みフォーム（左から出る・フッターに操作）
import { useState } from 'react'
import { Button, Drawer, Field, Input, Option, Select, Stack } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>絞り込み</Button>
      <Drawer
        open={open}
        onOpenChange={setOpen}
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
        <form>
          <Stack gap={4}>
            <Field label="キーワード">
              <Input name="q" autoComplete="off" />
            </Field>
            <Field label="状態">
              <Select name="status" placeholder="すべて">
                <Option value="open">未対応</Option>
                <Option value="done">完了</Option>
              </Select>
            </Field>
          </Stack>
        </form>
      </Drawer>
    </>
  )
}
