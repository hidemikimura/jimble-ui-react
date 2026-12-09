import type { CSSProperties } from 'react'
import { Breadcrumb, BreadcrumbItem } from '../../src'

export const title = 'Breadcrumb'

export default function BreadcrumbDemo() {
  return (
    <div className="pg-stack">
      {/* 基本（最後の項目が現在のページ） */}
      <Breadcrumb>
        <BreadcrumbItem href="#">ホーム</BreadcrumbItem>
        <BreadcrumbItem href="#">注文</BreadcrumbItem>
        <BreadcrumbItem>注文 #1024</BreadcrumbItem>
      </Breadcrumb>
      {/* 中央寄せ・名前の上書き */}
      <Breadcrumb label="場所（中央）" style={{ '--jimble-breadcrumb-justify': 'center' } as CSSProperties}>
        <BreadcrumbItem href="#">ホーム</BreadcrumbItem>
        <BreadcrumbItem href="#" current>
          設定
        </BreadcrumbItem>
      </Breadcrumb>
    </div>
  )
}
