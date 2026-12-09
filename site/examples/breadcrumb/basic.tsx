// title: 基本（最後の項目が現在のページ）
import { Breadcrumb, BreadcrumbItem } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Breadcrumb>
      <BreadcrumbItem href="#">ホーム</BreadcrumbItem>
      <BreadcrumbItem href="#">注文</BreadcrumbItem>
      <BreadcrumbItem>注文 #1024</BreadcrumbItem>
    </Breadcrumb>
  )
}
