// title: 一覧ページの組み立て例（ページ見出し・タブ・表・ページネーション）
// frame: 720
import {
  AppShell,
  Breadcrumb,
  BreadcrumbItem,
  Button,
  Card,
  NavItem,
  PageHeader,
  Pagination,
  SidebarNav,
  Tab,
  TabList,
  TabPanel,
  Table,
  Tabs,
  type TableColumn,
} from '@hidemikimura/jimble-ui-react'

interface Order {
  id: string
  customer: string
  amount: string
}

const columns: TableColumn<Order>[] = [
  { key: 'id', label: '注文番号', header: true },
  { key: 'customer', label: '顧客' },
  { key: 'amount', label: '金額', align: 'end' },
]

const orders: Order[] = [
  { id: '#1024', customer: '山田 太郎', amount: '¥12,800' },
  { id: '#1023', customer: '佐藤 花子', amount: '¥3,400' },
  { id: '#1022', customer: '鈴木 一郎', amount: '¥58,000' },
]

export default function Example() {
  return (
    <AppShell
      header={<strong>jimble 管理画面</strong>}
      sidebar={
        <SidebarNav>
          <NavItem href="#">ダッシュボード</NavItem>
          <NavItem href="#" current>
            注文
          </NavItem>
          <NavItem href="#">顧客</NavItem>
        </SidebarNav>
      }
    >
      <PageHeader
        heading="注文"
        description="受け付けた注文の一覧です。"
        breadcrumb={
          <Breadcrumb>
            <BreadcrumbItem href="#">ホーム</BreadcrumbItem>
            <BreadcrumbItem>注文</BreadcrumbItem>
          </Breadcrumb>
        }
        actions={<Button variant="primary">新規注文</Button>}
      />
      <Tabs label="注文の絞り込み" style={{ marginTop: '1rem' }}>
        <TabList>
          <Tab value="all">すべて</Tab>
          <Tab value="open">未処理</Tab>
        </TabList>
        <TabPanel value="all">
          <Card footer={<Pagination defaultPage={1} total={243} pageSize={20} size="sm" />}>
            <Table label="注文一覧" columns={columns} rows={orders} rowKey="id" />
          </Card>
        </TabPanel>
        <TabPanel value="open">未処理の注文はありません。</TabPanel>
      </Tabs>
    </AppShell>
  )
}
