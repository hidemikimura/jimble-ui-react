// title: リンクで描画する（hrefTemplate）— サーバーで描画するページ向け
import { Pagination } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return <Pagination defaultPage={3} totalPages={12} hrefTemplate="#page-{page}" label="ページネーション（リンク）" />
}
