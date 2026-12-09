// 画面の例: 注文の詳細（元: theme-lab/src/pages/order-detail.ts）。
// 見つからない id は、元と同じく最初の注文を表示する
import { useState } from 'react'
import {
  Alert,
  Badge,
  Breadcrumb,
  BreadcrumbItem,
  Button,
  Card,
  DescriptionItem,
  DescriptionList,
  Dialog,
  Field,
  Option,
  PageHeader,
  Select,
  Tab,
  TabList,
  TabPanel,
  Table,
  Tabs,
  Textarea,
  toast,
  type TableColumn,
} from '@hidemikimura/jimble-ui-react'
import { ORDERS, STATUS, yen, type Order } from '../data'
import type { PageProps } from '../routes'
import { renderRouterLink } from './sample/links'

interface LineItem {
  name: string
  qty: number
  price: number
}

const ITEM_COLUMNS: TableColumn<LineItem>[] = [
  { key: 'name', label: '商品', header: true },
  { key: 'qty', label: '数量', align: 'end' },
  { key: 'price', label: '金額', align: 'end', render: (i) => yen(Math.round(i.price)) },
]

const findOrder = (id: string | undefined): Order => ORDERS.find((o) => String(o.id) === id) ?? ORDERS[0]!

/** 明細は、合計金額から作った見本 */
const lineItems = (order: Order): LineItem[] => [
  { name: 'ワイヤレスキーボード', qty: 1, price: order.amount * 0.6 },
  { name: 'USB-C ケーブル 2m', qty: 2, price: order.amount * 0.15 },
]

export function OrderDetail(props: PageProps) {
  const order = findOrder(props.params.id)
  const [confirming, setConfirming] = useState(false)

  return (
    <>
      <PageHeader
        heading={`注文 #${order.id}`}
        description={`${order.customer} さん / ${order.date}`}
        breadcrumb={
          <Breadcrumb renderLink={renderRouterLink}>
            <BreadcrumbItem href="/">ホーム</BreadcrumbItem>
            <BreadcrumbItem href="/orders">注文</BreadcrumbItem>
            <BreadcrumbItem>#{order.id}</BreadcrumbItem>
          </Breadcrumb>
        }
        actions={
          <>
            <Button variant="primary" onClick={() => toast.success('保存しました')}>
              保存
            </Button>
            <Button variant="danger" onClick={() => setConfirming(true)}>
              キャンセル
            </Button>
          </>
        }
      />

      <Dialog
        open={confirming}
        onOpenChange={setConfirming}
        alert
        title={`注文 #${order.id} をキャンセルしますか？`}
        footer={
          <>
            <Button data-dialog-close data-autofocus>
              戻る
            </Button>
            <Button variant="danger" data-dialog-close onClick={() => toast.success('注文をキャンセルしました')}>
              キャンセルする
            </Button>
          </>
        }
      >
        この操作は取り消せません。顧客にキャンセルのメールが送られます。
      </Dialog>

      <div className="grid-2 section">
        <Card header={<h3>基本情報</h3>}>
          <DescriptionList>
            <DescriptionItem label="顧客">{order.customer}</DescriptionItem>
            <DescriptionItem label="状態">
              <Badge variant={STATUS[order.status].variant}>{STATUS[order.status].label}</Badge>
            </DescriptionItem>
            <DescriptionItem label="注文日">{order.date}</DescriptionItem>
            <DescriptionItem label="合計金額">{yen(order.amount)}</DescriptionItem>
            <DescriptionItem label="メール">
              <a href="mailto:taro@example.com">taro@example.com</a>
            </DescriptionItem>
          </DescriptionList>
        </Card>
        <Card header={<h3>配送</h3>}>
          <div className="stack">
            <Field label="配送先" hint="変更すると、顧客に通知されます">
              <Textarea rows={3} defaultValue="東京都千代田区1-1-1" />
            </Field>
            <Field label="配送状況">
              <Select defaultValue="preparing">
                <Option value="preparing">準備中</Option>
                <Option value="shipped">発送済み</Option>
                <Option value="delivered">配達完了</Option>
              </Select>
            </Field>
          </div>
        </Card>
      </div>

      <Tabs label="注文の詳細" className="section">
        <TabList>
          <Tab value="items">明細</Tab>
          <Tab value="history">履歴</Tab>
        </TabList>
        <TabPanel value="items">
          <Card>
            <Table label="明細" columns={ITEM_COLUMNS} rows={lineItems(order)} rowKey="name" />
          </Card>
        </TabPanel>
        <TabPanel value="history">
          <div className="stack">
            <Alert variant="success">入金を確認しました（{order.date} 10:24）。</Alert>
            <Alert variant="info">注文を受け付けました（{order.date} 09:58）。</Alert>
          </div>
        </TabPanel>
      </Tabs>
    </>
  )
}
