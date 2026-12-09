import { useState } from 'react'
import { Pagination } from '../../src'

export const title = 'Pagination'

export default function PaginationDemo() {
  const [page, setPage] = useState(7)
  return (
    <div className="pg-stack">
      {/* 基本（件数の表示つき） */}
      <Pagination defaultPage={1} total={243} pageSize={20} />
      <Pagination
        page={page}
        onPageChange={setPage}
        total={243}
        pageSize={20}
        size="sm"
        label="ページネーション（小）"
      />
      {/* リンクで描画する（hrefTemplate）— サーバーで描画するページ向け */}
      <Pagination defaultPage={3} totalPages={12} hrefTemplate="#page-{page}" label="ページネーション（リンク）" />
    </div>
  )
}
