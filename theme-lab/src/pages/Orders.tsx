// 画面の例: 注文の一覧（元: theme-lab/src/pages/orders.ts）。絞り込み・並べ替え・ページは React の state で持つ
import { useState } from 'react'
import {
  Badge,
  Breadcrumb,
  BreadcrumbItem,
  Button,
  Card,
  DateInput,
  DropdownMenu,
  Field,
  Icon,
  Input,
  MenuItem,
  Option,
  PageHeader,
  Pagination,
  Select,
  Tab,
  TabList,
  TabPanel,
  Table,
  Tabs,
  type TableColumn,
  type TableSort,
} from '@hidemikimura/jimble-ui-react'
import { ellipsisHorizontal } from '@hidemikimura/jimble-ui-react/icons'
import { ORDERS, STATUS, yen, type Order, type OrderStatus } from '../data'
import { Link } from '../router'
import type { PageProps } from '../routes'
import { renderRouterLink, spaClick } from './sample/links'

const PAGE_SIZE = 10
const TABS: { value: string; label: string; filter: (s: OrderStatus) => boolean }[] = [
  { value: 'all', label: 'すべて', filter: () => true },
  { value: 'open', label: '未処理', filter: (s) => s === 'pending' || s === 'preparing' },
  { value: 'shipped', label: '発送済み', filter: (s) => s === 'shipped' },
  { value: 'cancelled', label: 'キャンセル', filter: (s) => s === 'cancelled' },
]
const DEFAULT_SORT: TableSort = { key: 'id', direction: 'descending' }

interface Filters {
  tab: string
  keyword: string
  status: string
}

/** 絞り込みと並べ替えをした注文（元の配列は変えない） */
function filterOrders({ tab, keyword, status }: Filters, sort: TableSort): Order[] {
  const tabFilter = TABS.find((t) => t.value === tab)?.filter ?? (() => true)
  const sign = sort.direction === 'ascending' ? 1 : -1
  return ORDERS.filter((o) => tabFilter(o.status))
    .filter((o) => !status || o.status === status)
    .filter((o) => !keyword || `${o.customer}${o.id}`.includes(keyword))
    .sort((a, b) => sign * (sort.key === 'amount' ? a.amount - b.amount : a.id - b.id))
}

/** 行ごとの操作メニュー（項目は見た目の確認用。「詳細を開く」だけ動く） */
function RowMenu({ order }: { order: Order }) {
  const href = `/orders/${order.id}`
  return (
    <DropdownMenu
      trigger={
        <Button size="sm" variant="ghost" iconOnly aria-label={`#${order.id} の操作`}>
          <Icon icon={ellipsisHorizontal} />
        </Button>
      }
    >
      <MenuItem value="open" href={href} onClick={spaClick(href)}>
        詳細を開く
      </MenuItem>
      <MenuItem value="ship">発送済みにする</MenuItem>
      <MenuItem value="cancel" variant="danger">
        キャンセル
      </MenuItem>
    </DropdownMenu>
  )
}

const COLUMNS: TableColumn<Order>[] = [
  {
    key: 'id',
    label: '注文番号',
    header: true,
    sortable: true,
    render: (o) => <Link href={`/orders/${o.id}`}>#{o.id}</Link>,
  },
  { key: 'customer', label: '顧客' },
  {
    key: 'status',
    label: '状態',
    render: (o) => <Badge variant={STATUS[o.status].variant}>{STATUS[o.status].label}</Badge>,
  },
  { key: 'date', label: '注文日' },
  { key: 'amount', label: '金額', align: 'end', sortable: true, render: (o) => yen(o.amount) },
  { key: 'actions', label: '操作', align: 'end', render: (o) => <RowMenu order={o} /> },
]

export function Orders(_props: PageProps) {
  const [filters, setFilters] = useState<Filters>({ tab: 'all', keyword: '', status: '' })
  const [sort, setSort] = useState<TableSort>(DEFAULT_SORT)
  const [page, setPage] = useState(1)

  // 絞り込みを変えたら、1 ページ目に戻す
  const updateFilters = (patch: Partial<Filters>) => {
    setFilters((prev) => ({ ...prev, ...patch }))
    setPage(1)
  }

  const rows = filterOrders(filters, sort)
  const pageRows = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  return (
    <>
      <PageHeader
        heading="注文"
        description="受け付けた注文の一覧です。"
        breadcrumb={
          <Breadcrumb renderLink={renderRouterLink}>
            <BreadcrumbItem href="/">ホーム</BreadcrumbItem>
            <BreadcrumbItem>注文</BreadcrumbItem>
          </Breadcrumb>
        }
        actions={
          <>
            <Button variant="primary">新規注文</Button>
            <Button>CSV を出力</Button>
          </>
        }
      />

      <div className="filters">
        <Field label="キーワード">
          <Input
            placeholder="顧客名・注文番号"
            value={filters.keyword}
            onValueChange={(keyword) => updateFilters({ keyword })}
          />
        </Field>
        <Field label="状態">
          <Select placeholder="すべて" value={filters.status} onValueChange={(status) => updateFilters({ status })}>
            {Object.entries(STATUS).map(([value, s]) => (
              <Option key={value} value={value}>
                {s.label}
              </Option>
            ))}
          </Select>
        </Field>
        <Field label="注文日">
          <DateInput range />
        </Field>
      </div>

      <Tabs label="注文の絞り込み" value={filters.tab} onValueChange={(tab) => updateFilters({ tab })}>
        <TabList>
          {TABS.map((t) => (
            <Tab key={t.value} value={t.value}>
              {t.label}
            </Tab>
          ))}
        </TabList>
        {TABS.map((t) => (
          <TabPanel key={t.value} value={t.value}>
            {/* 表は選ばれているタブにだけ描く（同じ名前の表が並ばないように） */}
            {t.value === filters.tab ? (
              <Card
                footer={
                  <Pagination
                    page={page}
                    total={rows.length}
                    pageSize={PAGE_SIZE}
                    size="sm"
                    onPageChange={setPage}
                  />
                }
              >
                <Table
                  label="注文一覧"
                  columns={COLUMNS}
                  rows={pageRows}
                  sort={sort}
                  onSortChange={setSort}
                />
              </Card>
            ) : null}
          </TabPanel>
        ))}
      </Tabs>
    </>
  )
}
