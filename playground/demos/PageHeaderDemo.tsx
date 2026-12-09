import { Breadcrumb, BreadcrumbItem } from '../../src'
import { Button } from '../../src'
import { PageHeader } from '../../src'

export const title = 'PageHeader'

export default function PageHeaderDemo() {
  return (
    <div className="pg-stack">
      {/* パンくず・説明・操作つき */}
      <PageHeader
        heading="注文 #1024"
        description="2026-09-29 に受け付けた注文です。"
        breadcrumb={
          <Breadcrumb>
            <BreadcrumbItem href="#">ホーム</BreadcrumbItem>
            <BreadcrumbItem href="#">注文</BreadcrumbItem>
            <BreadcrumbItem>注文 #1024</BreadcrumbItem>
          </Breadcrumb>
        }
        actions={
          <>
            <Button>印刷</Button>
            <Button variant="primary">編集</Button>
          </>
        }
      />
      {/* 見出しだけ（レベル 2） */}
      <PageHeader heading="ダッシュボード" level={2} />
    </div>
  )
}
