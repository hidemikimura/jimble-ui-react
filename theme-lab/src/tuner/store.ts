// テーマ調整パネルの「試しの値」。document.documentElement の style に CSS 変数を直接当て、
// 変えた値の一覧（theme.css に書き出す分）を持つ。DOM の色の解決には依存しない（試験から使える）。
import { setForScheme } from '../merge'
import type { Preset } from '../presets'

import { THEME_EVENT } from './events'

export { THEME_EVENT }

export type PresetKind = 'theme' | 'density'

export interface TunerState {
  /** 試し中の値（変数名 → 値）。theme.css に書き出す分 */
  readonly overrides: ReadonlyMap<string, string>
  /** 出発点に選んだ既製のテーマ（空なら使わない） */
  readonly themeChoice: string
  /** 出発点に選んだ余白の段階（空なら使わない） */
  readonly densityChoice: string
  /** 変わるたびに増える（画面の値は DOM から読むので、描き直しの合図に使う） */
  readonly version: number
}

export interface TunerStoreOptions {
  /** 値を当てる要素（既定は document.documentElement） */
  target?: () => HTMLElement
  /** theme.css に書いてある値（なければ undefined） */
  declared: (name: string) => string | undefined
}

const EMPTY_STATE: TunerState = { overrides: new Map(), themeChoice: '', densityChoice: '', version: 0 }
const EMPTY_PRESETS: Readonly<Record<PresetKind, ReadonlySet<string>>> = {
  theme: new Set(),
  density: new Set(),
}

export class TunerStore {
  #state: TunerState = EMPTY_STATE
  readonly #listeners = new Set<() => void>()
  readonly #target: () => HTMLElement
  readonly #declared: (name: string) => string | undefined
  /** 出発点が当てた変数。選び直したら、前の分を外してから当てる */
  #fromPreset = EMPTY_PRESETS
  /** 「ライトからダークを作る」で作ったダークの値（手で直した色と区別して、作り直すため） */
  #generatedDark: ReadonlyMap<string, string> = new Map()

  constructor({ target = () => document.documentElement, declared }: TunerStoreOptions) {
    this.#target = target
    this.#declared = declared
  }

  /** useSyncExternalStore 用 */
  subscribe = (listener: () => void): (() => void) => {
    this.#listeners.add(listener)
    return () => this.#listeners.delete(listener)
  }

  getState = (): TunerState => this.#state

  /** いまの値（試し中の値、なければ theme.css の値） */
  now(name: string): string | undefined {
    return this.#state.overrides.get(name) ?? this.#declared(name)
  }

  /** 値を試す */
  apply(name: string, value: string): void {
    this.applyMany([[name, value]])
  }

  /** 複数の値を、まとめて試す（描き直しは 1 回） */
  applyMany(entries: readonly (readonly [string, string])[]): void {
    if (entries.length === 0) return
    const style = this.#target().style
    for (const [name, value] of entries) style.setProperty(name, value)
    this.#commit({ overrides: new Map([...this.#state.overrides, ...entries]) })
  }

  /** 空にしたら、試した変更を取り消す（theme.css の値に戻る） */
  set(name: string, value: string): void {
    const trimmed = value.trim()
    if (trimmed !== '') return this.apply(name, trimmed)
    this.#target().style.removeProperty(name)
    this.#commit({ overrides: without(this.#state.overrides, [name]) })
  }

  /**
   * 色を、表示中のモードの側だけ変える。段階（scale）の色は、両方のモードで同じ。
   * 1 つの値の変数は、ダークで選ぶと light-dark(いまの値, 選んだ色) になる。
   */
  setColor(name: string, value: string, { scale, scheme }: { scale: boolean; scheme: 'light' | 'dark' }): void {
    if (scale || value === '') return this.set(name, value)
    this.set(name, setForScheme(this.now(name), scheme, value))
  }

  /** 出発点を当てる。前に当てた分を外してから、選んだものの値を試しの値として入れる */
  applyPreset(kind: PresetKind, preset: Preset | undefined): void {
    const style = this.#target().style
    const previous = this.#fromPreset[kind]
    for (const name of previous) style.removeProperty(name)
    const decls = preset?.decls ?? []
    for (const d of decls) style.setProperty(d.name, d.value)
    this.#fromPreset = { ...this.#fromPreset, [kind]: new Set(decls.map((d) => d.name)) }
    const overrides = new Map([...without(this.#state.overrides, previous), ...decls.map((d) => [d.name, d.value] as const)])
    const choice = preset?.name ?? ''
    this.#commit(kind === 'theme' ? { overrides, themeChoice: choice } : { overrides, densityChoice: choice })
  }

  /** 試した変更を、すべて捨てる */
  reset(): void {
    const style = this.#target().style
    for (const name of this.#state.overrides.keys()) style.removeProperty(name)
    this.#fromPreset = EMPTY_PRESETS
    this.#generatedDark = new Map()
    this.#commit({ overrides: new Map(), themeChoice: '', densityChoice: '' })
  }

  /** 値は変えずに、描き直させる（モードの切り替え・theme.css の保存のあと） */
  touch(): void {
    this.#commit({})
  }

  generatedDarkOf(name: string): string | undefined {
    return this.#generatedDark.get(name)
  }

  rememberDark(name: string, value: string): void {
    this.#generatedDark = new Map([...this.#generatedDark, [name, value]])
  }

  #commit(patch: Partial<Omit<TunerState, 'version'>>): void {
    this.#state = { ...this.#state, ...patch, version: this.#state.version + 1 }
    for (const listener of this.#listeners) listener()
    window.dispatchEvent(new Event(THEME_EVENT))
  }
}

function without(map: ReadonlyMap<string, string>, names: Iterable<string>): Map<string, string> {
  const drop = new Set(names)
  return new Map([...map].filter(([name]) => !drop.has(name)))
}
