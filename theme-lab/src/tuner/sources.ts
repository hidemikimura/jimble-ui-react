// テーマ調整パネルが読む CSS: いまの theme.css、ライブラリの既定（tokens.css）、既製のテーマ、余白の段階。
import themeRaw from '../theme.css?raw'
import tokensRaw from '@hidemikimura/jimble-ui-react/tokens.css?raw'
import densityRaw from '@hidemikimura/jimble-ui-react/density.css?raw'
import { findDuplicates, scanDecls, splitLightDark, type Duplicate } from '../merge'
import { parseDensityCss, parseThemeCss, type Preset } from '../presets'

/** ライブラリの既製のテーマ（src/styles/themes/*.css）。名前の順 */
export const THEMES: readonly Preset[] = Object.values(
  import.meta.glob<string>('../../../src/styles/themes/*.css', { query: '?raw', import: 'default', eager: true }),
)
  .map(parseThemeCss)
  .sort((a, b) => a.name.localeCompare(b.name))

/** 余白の段階（src/styles/density.css） */
export const DENSITIES: readonly Preset[] = parseDensityCss(densityRaw)

/** ライブラリの既定のライト・ダーク（tokens.css の light-dark）。変数名 → [ライト, ダーク] */
export const DEFAULTS: ReadonlyMap<string, readonly [light: string, dark: string]> = new Map(
  scanDecls(tokensRaw).flatMap((d) => {
    const pair = splitLightDark(d.value)
    return pair ? [[d.name, pair] as const] : []
  }),
)

/** いまの theme.css の中身（保存すると、画面を読み込み直さずに入れ替わる） */
let themeSource: string = themeRaw
import.meta.hot?.accept('../theme.css?raw', (mod) => {
  if (mod) themeSource = mod.default as string
})

export const currentThemeSource = (): string => themeSource

/** theme.css に同じ変数が複数回あるか（あれば、いちばん下の行だけが効く） */
export const duplicatesNow = (): Duplicate[] => findDuplicates(themeSource)

/** theme.css に書いてある値（同じ変数が複数あれば、効いている いちばん下の値）。なければ undefined */
export const declared = (name: string): string | undefined =>
  scanDecls(themeSource).findLast((d) => d.name === name)?.value

const initialDuplicates = duplicatesNow()
if (initialDuplicates.length)
  console.warn(
    `theme.css に、同じ変数が複数回書かれています（${initialDuplicates.length} 種類）。いちばん下の行だけが効きます。` +
      '`npm run tidy` で整理できます。',
    initialDuplicates.map((d) => d.name),
  )
