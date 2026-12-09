// 部品一覧（元: theme-lab/src/pages/components.ts）。色を変えたときに、すべての部品の見た目をまとめて確かめる
import { Button, PageHeader } from '@hidemikimura/jimble-ui-react'
import type { PageProps } from '../routes'
import { CONTROL_SECTIONS, ControlStates } from './ControlStates'
import { BadgeCard, ButtonSection, IconCard, LayoutSection } from './components/BasicSections'
import { FeedbackSection } from './components/FeedbackSection'
import { DataCard, NavCard } from './components/NavDataSections'
import { AlertSection, OverlaySection } from './components/OverlaySections'
import './catalog-pages.css'

// 目次(ページの中の移動。ルーターに渡さないよう、リンクではなくボタンでスクロールする)
const SECTIONS: [id: string, title: string][] = [
  ['sec-button', 'ボタン'],
  ['sec-badge', 'バッジ・アバター・タグ・バナー'],
  ['sec-icon', 'アイコン・ツールチップ'],
  ['sec-alert', 'アラート'],
  ['sec-overlay', 'ダイアログ・メニュー・通知'],
  ['sec-nav', 'タブ・ページネーション'],
  ['sec-data', '表・説明リスト'],
  ...CONTROL_SECTIONS,
]

const jump = (id: string) =>
  document.getElementById(id)?.scrollIntoView({
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
  })

export function Components(_props: PageProps) {
  return (
    <>
      <PageHeader
        heading="部品一覧"
        description="色を変えたときに、すべての部品の見た目をまとめて確認するページです。マウスを重ねる・フォーカスする・操作する、で状態の色も確かめてください。かんばん・サイドバー・ヘッダーは、ほかのページで見られます。"
      />
      <nav className="toc" aria-label="このページの目次">
        {SECTIONS.map(([id, title]) => (
          <Button key={id} size="sm" variant="ghost" onClick={() => jump(id)}>
            {title}
          </Button>
        ))}
      </nav>

      <ButtonSection />
      <div className="grid-2 section">
        <BadgeCard />
        <IconCard />
      </div>
      <LayoutSection />
      <FeedbackSection />
      <AlertSection />
      <OverlaySection />
      <div className="grid-2 section">
        <NavCard />
        <DataCard />
      </div>

      <h2 className="section">入力部品の状態</h2>
      <p className="muted">通常・入力済み・無効・読み取り専用・エラーを、部品ごとに並べています。</p>
      <ControlStates />
    </>
  )
}
