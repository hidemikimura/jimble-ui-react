// 部品一覧: タブ・ページネーション・パンくず・ステッパー、説明リスト・表
import {
  Badge,
  Breadcrumb,
  BreadcrumbItem,
  Card,
  DescriptionItem,
  DescriptionList,
  Pagination,
  Step,
  Stepper,
  Tab,
  TabList,
  TabPanel,
  Table,
  Tabs,
  type BreadcrumbRenderLink,
  type TableColumn,
} from '@hidemikimura/jimble-ui-react'
import { Link } from '../../router'

/** パンくずのリンクは、サイトの中を移るリンクにする（ページを読み込み直さない） */
const renderLink: BreadcrumbRenderLink = (props) => <Link {...props} />

interface FruitRow {
  id: string
  name: string
  qty: number
}
const FRUIT_COLUMNS: TableColumn<FruitRow>[] = [
  { key: 'name', label: '名前', header: true, sortable: true },
  { key: 'qty', label: '数量', align: 'end' },
]
const FRUITS: FruitRow[] = [
  { id: 'apple', name: 'りんご', qty: 12 },
  { id: 'orange', name: 'みかん', qty: 8 },
]

export function NavCard() {
  return (
    <Card id="sec-nav" header={<h3>タブ・ページネーション・パンくず</h3>}>
      <div className="stack">
        <Breadcrumb renderLink={renderLink}>
          <BreadcrumbItem href="/">ホーム</BreadcrumbItem>
          <BreadcrumbItem href="/orders">注文</BreadcrumbItem>
          <BreadcrumbItem>詳細</BreadcrumbItem>
        </Breadcrumb>
        <Tabs label="タブの見本">
          <TabList>
            <Tab value="a">すべて</Tab>
            <Tab value="b">未処理</Tab>
            <Tab value="c" disabled>
              無効
            </Tab>
          </TabList>
          <TabPanel value="a">タブの内容です。</TabPanel>
          <TabPanel value="b">未処理の内容です。</TabPanel>
        </Tabs>
        <Pagination defaultPage={7} total={243} pageSize={20} size="sm" />
        <Stepper label="予約の登録の見本" value="plan">
          <Step value="shop" description="渋谷店">
            店舗
          </Step>
          <Step value="plan" error description="カット 60 分">
            プラン
          </Step>
          <Step value="date">日時</Step>
          <Step value="confirm">確認</Step>
        </Stepper>
      </div>
    </Card>
  )
}

export function DataCard() {
  return (
    <Card id="sec-data" header={<h3>説明リスト・表</h3>}>
      <div className="stack">
        <DescriptionList>
          <DescriptionItem label="氏名">山田 太郎</DescriptionItem>
          <DescriptionItem label="状態">
            <Badge variant="success">有効</Badge>
          </DescriptionItem>
        </DescriptionList>
        <Table label="表の見本" columns={FRUIT_COLUMNS} rows={FRUITS} />
      </div>
    </Card>
  )
}
