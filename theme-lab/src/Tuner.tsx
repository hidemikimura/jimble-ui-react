// テーマ調整パネル（元: theme-lab/src/tuner.ts の <lab-tuner>）。値をその場で試す
// （ブラウザの中だけ。document.documentElement の style に当てる。決めた値は theme.css に書く）
import { useEffect, useState, useSyncExternalStore } from 'react'
import { Button, Icon, Input, toast } from '@hidemikimura/jimble-ui-react'
import { swatch } from '@hidemikimura/jimble-ui-react/icons'
import { CATALOG, type Group } from './catalog'
import { varHex } from './color'
import { applyOverrides } from './merge'
import { SCHEME_EVENT, activeScheme, setScheme } from './scheme'
import { generateDark } from './tuner/dark'
import { EntryGroup } from './tuner/EntryGroup'
import {
  COPY_FAILED_NOTICE,
  copiedNotice,
  countEntries,
  darkNotice,
  scaleNotice,
  scaleOverrides,
} from './tuner/logic'
import { DEFAULTS, DENSITIES, THEMES, currentThemeSource, declared, duplicatesNow } from './tuner/sources'
import { StartingPoints } from './tuner/StartingPoints'
import { TunerStore, type PresetKind } from './tuner/store'
import './tuner.css'

const TOTAL = countEntries(CATALOG)

export function Tuner() {
  const [store] = useState(() => new TunerStore({ declared }))
  const { overrides, themeChoice, densityChoice } = useSyncExternalStore(store.subscribe, store.getState)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const scheme = activeScheme()

  useEffect(() => {
    // ライト・ダークを切り替えたら、色の入力欄を、そのモードの色にする
    const onScheme = () => store.touch()
    window.addEventListener(SCHEME_EVENT, onScheme)
    return () => window.removeEventListener(SCHEME_EVENT, onScheme)
  }, [store])

  useEffect(() => {
    const hot = import.meta.hot
    if (!hot) return
    // theme.css を保存して（HMR で）読み込み直されたら、試し中の変更は theme.css の値と食い違うので、捨てる
    const onUpdate = () => (store.getState().overrides.size ? store.reset() : store.touch())
    hot.on('vite:afterUpdate', onUpdate)
    return () => hot.off('vite:afterUpdate', onUpdate)
  }, [store])

  const generateScale = (g: Group) => {
    if (!g.scale) return
    store.applyMany(scaleOverrides(g.scale, g.entries, varHex(`--jimble-color-${g.scale}-600`)))
    toast(scaleNotice(g.scale))
  }

  const makeDark = () => {
    const result = generateDark(store, DEFAULTS)
    setScheme('dark') // 作った色を、そのまま見られるように
    toast(darkNotice(result))
  }

  const choosePreset = (kind: PresetKind, name: string) =>
    store.applyPreset(kind, (kind === 'theme' ? THEMES : DENSITIES).find((p) => p.name === name))

  /** theme.css 全体を、調整した値で書き換えてコピーする（同じ変数は 1 回だけ。説明のコメントは残る） */
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(applyOverrides(currentThemeSource(), overrides))
      toast(copiedNotice(overrides.size))
    } catch {
      toast(COPY_FAILED_NOTICE)
    }
  }

  const duplicates = duplicatesNow()

  return (
    <div className="lab-tuner">
      <Button
        className="lab-tuner-fab"
        variant="primary"
        aria-expanded={open}
        prefix={<Icon icon={swatch} size="sm" />}
        onClick={() => setOpen((o) => !o)}
      >
        テーマ調整
      </Button>
      {open ? (
        <section className="lab-tuner-panel" aria-label="テーマ調整">
          <header className="lab-tuner-header">テーマ調整（試し用・{TOTAL} 項目）</header>
          <div className="lab-tuner-search">
            <Input
              size="sm"
              type="search"
              aria-label="変数を探す"
              placeholder="変数を探す（例: shadow・角丸・ボタン）"
              value={query}
              onValueChange={setQuery}
            />
          </div>
          <div className="lab-tuner-body">
            <DuplicateWarning names={duplicates.map((d) => d.name)} />
            <p className="lab-tuner-note" role="status">
              いまは<strong>{scheme === 'dark' ? 'ダーク' : 'ライト'}</strong>
              の色を表示しています。色を選ぶと、<strong>このモードの色だけ</strong>
              が変わります（ヘッダーの右の「OS に従う・ライト・ダーク」で切り替え）。段階（50〜950）は、両方のモードで同じです。
            </p>
            <div className="lab-tuner-actions">
              <Button size="sm" onClick={makeDark}>
                ライトからダークを作る
              </Button>
              <span className="lab-tuner-note">
                ライトで変えた分を、既定のダークに引き継ぎます（手で直したダークの色は残す）
              </span>
            </div>
            <StartingPoints
              themes={THEMES}
              densities={DENSITIES}
              themeChoice={themeChoice}
              densityChoice={densityChoice}
              onChoose={choosePreset}
            />
            <p className="lab-tuner-warn">
              ここで変えた値は、<strong>このブラウザの中だけ</strong>で、theme.css を保存すると破棄されます。決めた値は「theme.css
              をコピー」で、<code>theme.css</code> の中身を<strong>置き換えて</strong>
              ください（末尾に足すと、同じ変数が重なります）。入力欄を空にすると、その変更を取り消します。
            </p>
            {CATALOG.map((g, i) => (
              <EntryGroup
                key={g.title}
                group={g}
                first={i === 0}
                query={query}
                store={store}
                scheme={scheme}
                onGenerateScale={generateScale}
              />
            ))}
          </div>
          <footer className="lab-tuner-footer">
            <Button
              size="sm"
              variant="primary"
              disabled={overrides.size === 0 && duplicates.length === 0}
              onClick={() => void copy()}
            >
              theme.css をコピー
            </Button>
            <Button size="sm" disabled={overrides.size === 0} onClick={() => store.reset()}>
              試した変更を破棄
            </Button>
            <span className="lab-tuner-note lab-tuner-total">{overrides.size} 件</span>
          </footer>
        </section>
      ) : null}
    </div>
  )
}

/** 同じ変数が複数回書かれていると、上の行（説明つき）を書き換えても効かない */
function DuplicateWarning({ names }: { names: readonly string[] }) {
  if (names.length === 0) return null
  return (
    <p className="lab-tuner-warn" role="alert">
      <strong>theme.css に、同じ変数が複数回書かれています（{names.length} 種類）。</strong>
      いちばん下の行だけが効くので、上の行（説明つき）を書き換えても、変わりません。<code>npm run tidy</code>
      で整理するか、下の「theme.css をコピー」で、整理した全体を取り出せます。例:{' '}
      {names
        .slice(0, 3)
        .map((n) => n.replace('--jimble-', ''))
        .join('・')}
    </p>
  )
}
