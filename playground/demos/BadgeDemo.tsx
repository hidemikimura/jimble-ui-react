import type { CSSProperties } from 'react'
import { Badge } from '../../src'

export const title = 'Badge'

export default function BadgeDemo() {
  return (
    <>
      <div className="pg-row">
        <Badge>下書き</Badge>
        <Badge variant="primary">公開中</Badge>
        <Badge variant="success">完了</Badge>
        <Badge variant="warning">保留</Badge>
        <Badge variant="danger">失敗</Badge>
        <Badge variant="info">情報</Badge>
      </div>
      <div className="pg-row">
        <Badge size="sm" variant="success">
          小
        </Badge>
        <Badge variant="success">中（既定）</Badge>
        <Badge variant="danger" prefix={<span aria-hidden="true">●</span>}>
          停止中
        </Badge>
      </div>
      <div className="pg-row">
        <Badge
          dot
          style={
            {
              '--jimble-badge-bg': '#e0e7f3',
              '--jimble-badge-text': '#1b2a4a',
              '--jimble-badge-border': '#aab8d6',
            } as CSSProperties
          }
        >
          navy
        </Badge>
        <Badge
          dot
          style={
            {
              '--jimble-badge-bg': '#f1ecd6',
              '--jimble-badge-text': '#4a4220',
              '--jimble-badge-border': '#cdc08a',
            } as CSSProperties
          }
        >
          khaki
        </Badge>
        <Badge dot variant="danger">
          当日キャンセル
        </Badge>
      </div>
    </>
  )
}
