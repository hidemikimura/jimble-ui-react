import { Banner } from '../../src'
import { Button } from '../../src'

export const title = 'Banner'

export default function BannerDemo() {
  return (
    <div className="pg-stack">
      {/* 3 つの種類 */}
      <Banner variant="info">今夜 22 時から 23 時まで、保守のため止まります。</Banner>
      <Banner variant="warning">
        契約の期限が 3 日後に切れます。<a href="#plan">プランを見る</a>
      </Banner>
      <Banner variant="danger" dismissible>
        一部の機能が使えません。復旧まで、しばらくお待ちください。
      </Banner>
      {/* 操作つき */}
      <Banner
        variant="warning"
        actions={
          <Button size="sm" variant="secondary">
            再読み込み
          </Button>
        }
      >
        新しいバージョンがあります。
      </Banner>
    </div>
  )
}
