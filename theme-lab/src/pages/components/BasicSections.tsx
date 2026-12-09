// 部品一覧: ボタン・バッジなど・アイコン・配置の見本
import {
  Avatar,
  AvatarGroup,
  Badge,
  Banner,
  Button,
  Card,
  Grid,
  Icon,
  Spinner,
  Stack,
  Tag,
  TagGroup,
  Tooltip,
} from '@hidemikimura/jimble-ui-react'
import {
  bell,
  checkCircle,
  cog6Tooth,
  exclamationTriangle,
  informationCircle,
  plus,
  trash,
  xCircle,
} from '@hidemikimura/jimble-ui-react/icons'

const BUTTON_VARIANTS = ['primary', 'secondary', 'danger', 'ghost'] as const
const BADGE_VARIANTS = ['neutral', 'primary', 'success', 'warning', 'danger', 'info'] as const
const SAMPLE_ICONS = [checkCircle, exclamationTriangle, informationCircle, xCircle, bell, cog6Tooth, trash]

export function ButtonSection() {
  return (
    <Card className="section" id="sec-button" header={<h3>ボタン</h3>}>
      <div className="stack">
        {BUTTON_VARIANTS.map((variant) => (
          <div className="row" key={variant}>
            <span className="muted catalog-variant">{variant}</span>
            <Button variant={variant} size="sm">
              小
            </Button>
            <Button variant={variant}>中</Button>
            <Button variant={variant} size="lg">
              大
            </Button>
            <Button variant={variant} disabled>
              無効
            </Button>
            <Button variant={variant} loading>
              読み込み中
            </Button>
            <Button variant={variant} prefix={<Icon icon={plus} size="sm" />}>
              アイコン付き
            </Button>
          </div>
        ))}
        <div className="row">
          <span className="muted catalog-variant">幅いっぱい・アイコンのみ</span>
          <Button variant="primary" block className="catalog-block">
            幅いっぱい
          </Button>
          <Button variant="secondary" iconOnly aria-label="設定">
            <Icon icon={cog6Tooth} />
          </Button>
          <Button variant="ghost" iconOnly aria-label="削除">
            <Icon icon={trash} />
          </Button>
        </div>
      </div>
    </Card>
  )
}

export function BadgeCard() {
  return (
    <Card id="sec-badge" header={<h3>バッジ・アバター・タグ・バナー</h3>}>
      <div className="row">
        {BADGE_VARIANTS.map((v) => (
          <Badge key={v} variant={v}>
            {v}
          </Badge>
        ))}
      </div>
      <div className="row catalog-gap">
        {BADGE_VARIANTS.map((v) => (
          <Badge key={v} variant={v} size="sm">
            {v}
          </Badge>
        ))}
      </div>
      <div className="row catalog-gap">
        <Avatar name="佐藤 花子" />
        <Avatar name="開発部" shape="square" />
        <AvatarGroup label="担当者" max={2}>
          <Avatar name="鈴木 一郎" size="sm" />
          <Avatar name="高橋 次郎" size="sm" />
          <Avatar name="田中 三郎" size="sm" />
        </AvatarGroup>
      </div>
      {/* 色を試すページなので、×を押してもタグを外さない（onRemove で一覧から外さなければ残る） */}
      <TagGroup label="絞り込みの条件" className="catalog-gap">
        <Tag removable>状態: 受付中</Tag>
        <Tag removable>地域: 東京</Tag>
        <Tag>固定のラベル</Tag>
      </TagGroup>
      <Banner variant="warning" className="catalog-gap">
        今夜 22 時から、保守のため止まります。
      </Banner>
    </Card>
  )
}

export function IconCard() {
  return (
    <Card id="sec-icon" header={<h3>スピナー・アイコン・ツールチップ</h3>}>
      <div className="row">
        <Spinner size="sm" />
        <Spinner />
        <Spinner size="lg" variant="primary" />
        {SAMPLE_ICONS.map((icon) => (
          <Icon key={icon.name} icon={icon} size="lg" />
        ))}
        <Tooltip text="ツールチップの見え方です">
          <Button>マウスを重ねる</Button>
        </Tooltip>
      </div>
    </Card>
  )
}

export function LayoutSection() {
  return (
    <Card className="section" id="sec-layout" header={<h3>配置（Stack・Grid）</h3>}>
      <Stack gap={3}>
        <span className="muted">余白は --jimble-spacing の倍数。密度を変えると、間隔も一緒に変わります。</span>
        <Grid minColumnWidth="10rem" gap={3}>
          {['一', '二', '三', '四'].map((n) => (
            <Card key={n}>カード {n}</Card>
          ))}
        </Grid>
        <Stack direction="horizontal" gap={2} justify="end">
          <Button>取り消す</Button>
          <Button variant="primary">保存</Button>
        </Stack>
      </Stack>
    </Card>
  )
}
