// title: ルーターと組み合わせる（renderLink）
import { useState } from 'react'
import { Breadcrumb, BreadcrumbItem, Stack, type BreadcrumbLinkProps } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  const [path, setPath] = useState('/orders/1024')

  // ルーターのリンクの代わり（react-router なら <Link {...props} to={props.href} /> を返す）
  const renderLink = (props: BreadcrumbLinkProps) => (
    <a
      {...props}
      onClick={(event) => {
        event.preventDefault()
        setPath(props.href)
      }}
    />
  )

  return (
    <Stack gap={2}>
      <Breadcrumb renderLink={renderLink}>
        <BreadcrumbItem href="/">ホーム</BreadcrumbItem>
        <BreadcrumbItem href="/orders">注文</BreadcrumbItem>
        <BreadcrumbItem>注文 #1024</BreadcrumbItem>
      </Breadcrumb>
      <p style={{ margin: 0 }}>選んだパス: {path}</p>
    </Stack>
  )
}
