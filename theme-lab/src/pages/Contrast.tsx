// コントラスト（元: theme-lab/src/pages/contrast.ts）。いまの色で、文字と背景の組み合わせを WCAG 2.2 AA で判定する
import { useEffect, useMemo, useReducer } from 'react'
import { Alert, Badge, Button, Card, PageHeader } from '@hidemikimura/jimble-ui-react'
import { contrastOfVars, type Scheme } from '../color'
import { PAIRS, v } from '../pairs'
import type { PageProps } from '../routes'
import { SCHEME_EVENT } from '../scheme'
import './catalog-pages.css'

import { THEME_EVENT } from '../tuner/events'

const SCHEMES: [Scheme, string][] = [
  ['light', 'ライト'],
  ['dark', 'ダーク'],
]

interface Result {
  ratio: number | null
  ok: boolean
}

interface Row {
  fg: string
  bg: string
  min: number
  use: string
  results: Result[]
}

function computeRows(): Row[] {
  return PAIRS.map(([fg, bg, min, use]) => ({
    fg,
    bg,
    min,
    use,
    results: SCHEMES.map(([scheme]): Result => {
      const ratio = contrastOfVars(v(fg), v(bg), scheme)
      return { ratio, ok: ratio !== null && ratio >= min }
    }),
  }))
}

/**
 * 色が変わったら、描き直す合図を出す。
 * テーマ調整（THEME_EVENT と :root の style の書き換え）・表示のモード（SCHEME_EVENT）を見張る
 */
function useThemeTick(): [number, () => void] {
  const [tick, bump] = useReducer((n: number) => n + 1, 0)
  useEffect(() => {
    window.addEventListener(THEME_EVENT, bump)
    window.addEventListener(SCHEME_EVENT, bump)
    const observer = new MutationObserver(bump)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'class'] })
    return () => {
      window.removeEventListener(THEME_EVENT, bump)
      window.removeEventListener(SCHEME_EVENT, bump)
      observer.disconnect()
    }
  }, [])
  return [tick, bump]
}

/** 見本・比・結果（そのモードで） */
function ResultCell({ fg, bg, scheme, result }: { fg: string; bg: string; scheme: Scheme; result: Result }) {
  return (
    <td>
      <span className="sample" style={{ colorScheme: scheme, color: `var(${v(fg)})`, background: `var(${v(bg)})` }}>
        あア Aa
      </span>
      <span className="ratio">{result.ratio === null ? '—' : `${result.ratio.toFixed(2)}:1`}</span>
      <Badge variant={result.ok ? 'success' : 'danger'}>{result.ok ? '合格' : '不足'}</Badge>
    </td>
  )
}

function summary(rows: Row[]): { ok: boolean; text: string } {
  const ng = SCHEMES.map(([, label], i) => ({
    label,
    count: rows.filter((r) => !r.results[i]!.ok).length,
  })).filter((n) => n.count > 0)
  if (ng.length === 0) return { ok: true, text: `すべて基準を満たしています（${rows.length} 件 × ライト・ダーク）。` }
  const counts = ng.map((n) => `${n.label} ${n.count} 件`).join('・')
  return { ok: false, text: `基準を満たしていない組み合わせがあります（${counts}）。` }
}

export function Contrast(_props: PageProps) {
  const [tick, redraw] = useThemeTick()
  // tick が変わるたびに、いまの CSS 変数から計算し直す
  const rows = useMemo(computeRows, [tick])
  const { ok, text } = summary(rows)
  return (
    <>
      <PageHeader
        heading="コントラスト"
        description="文字と背景の組み合わせが、基準(WCAG 2.2 AA)を満たしているかを、いまの色で、ライトとダークの両方について計算します。"
        actions={<Button onClick={redraw}>再計算</Button>}
      />
      <Alert variant={ok ? 'success' : 'danger'} className="catalog-contrast-block">
        {text}
      </Alert>
      <Card className="catalog-contrast-block">
        <table className="contrast">
          <thead>
            <tr>
              <th>用途</th>
              <th>前景</th>
              <th>背景</th>
              <th>必要</th>
              {SCHEMES.map(([scheme, label]) => (
                <th key={scheme}>{label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={`${r.fg}|${r.bg}`}>
                <td>{r.use}</td>
                <td>
                  <code>{r.fg}</code>
                </td>
                <td>
                  <code>{r.bg}</code>
                </td>
                <td>{r.min}:1</td>
                {SCHEMES.map(([scheme], i) => (
                  <ResultCell key={scheme} fg={r.fg} bg={r.bg} scheme={scheme} result={r.results[i]!} />
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      <p className="muted">
        文字は 4.5:1、入力欄の枠・フォーカスリング・アイコンは 3:1 以上が目安です。色を変えたら、この画面で確認してください。
      </p>
    </>
  )
}
