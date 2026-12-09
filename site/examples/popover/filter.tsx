// title: 絞り込みの条件（中にセレクトやチェックボックスを置ける）
import { useState } from 'react'
import {
  Button,
  Checkbox,
  Field,
  Icon,
  Option,
  Popover,
  Select,
  Stack,
  toast,
} from '@hidemikimura/jimble-ui-react'
import { funnel } from '@hidemikimura/jimble-ui-react/icons'

export default function Example() {
  // 適用したら閉じるので、開閉を制御する
  const [open, setOpen] = useState(false)
  return (
    <Popover
      heading="絞り込み"
      open={open}
      onOpenChange={setOpen}
      trigger={<Button prefix={<Icon icon={funnel} />}>絞り込み</Button>}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault()
          toast('条件を適用しました')
          setOpen(false)
        }}
      >
        <Stack gap={4}>
          <Field label="状態">
            <Select name="status" defaultValue="all">
              <Option value="all">すべて</Option>
              <Option value="new">新規</Option>
              <Option value="shipped">発送済み</Option>
            </Select>
          </Field>
          <Checkbox name="mine">自分の担当だけ</Checkbox>
          <Stack direction="horizontal" gap={2} justify="end">
            <Button type="reset">リセット</Button>
            <Button type="submit" variant="primary">
              適用
            </Button>
          </Stack>
        </Stack>
      </form>
    </Popover>
  )
}
