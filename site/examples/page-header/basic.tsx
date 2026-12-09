// title: パンくず・説明・操作つき
import { Breadcrumb, BreadcrumbItem, Button, PageHeader } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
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
  )
}
