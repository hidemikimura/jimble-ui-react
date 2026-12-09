// title: 基本（右から出るサイドモーダル）
import { useState } from 'react'
import { Badge, Button, DescriptionItem, DescriptionList, Drawer } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="primary" onClick={() => setOpen(true)}>
        詳細を開く
      </Button>
      <Drawer
        open={open}
        onOpenChange={setOpen}
        title="注文 #1024"
        footer={<Button data-dialog-close>閉じる</Button>}
      >
        <DescriptionList>
          <DescriptionItem label="顧客">株式会社サンプル</DescriptionItem>
          <DescriptionItem label="金額">¥128,000</DescriptionItem>
          <DescriptionItem label="状態">
            <Badge variant="success">出荷済み</Badge>
          </DescriptionItem>
        </DescriptionList>
      </Drawer>
    </>
  )
}
