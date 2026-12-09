// ヘッダーの右の設定（表示・余白・言語）。部品の Select で作る（このサイト自体も jimble-ui-react で動かす）
import { useState } from 'react'
import { Option, Select } from '@hidemikimura/jimble-ui-react'
import { DENSITIES, LANGS, SCHEMES, applySettings, loadSettings, saveSettings, type Settings } from './settings'

const SCHEME_LABELS: Record<string, string> = { 'light dark': 'OS に従う', light: 'ライト', dark: 'ダーク' }
const LANG_LABELS: Record<string, string> = { ja: '日本語', en: 'English' }

export function Tools() {
  const [settings, setSettings] = useState<Settings>(loadSettings)
  const update = (patch: Partial<Settings>) => {
    const next = { ...settings, ...patch }
    setSettings(next)
    applySettings(next)
    saveSettings(next)
  }
  return (
    <>
      <Select size="sm" aria-label="表示（ライト・ダーク）" value={settings.scheme} onValueChange={(v) => update({ scheme: v as Settings['scheme'] })}>
        {SCHEMES.map((s) => (
          <Option key={s} value={s}>
            {SCHEME_LABELS[s]}
          </Option>
        ))}
      </Select>
      <Select size="sm" aria-label="余白の段階" value={settings.density} onValueChange={(v) => update({ density: v as Settings['density'] })}>
        {DENSITIES.map((d) => (
          <Option key={d} value={d}>
            {d}
          </Option>
        ))}
      </Select>
      <Select size="sm" aria-label="部品の言語" value={settings.lang} onValueChange={(v) => update({ lang: v as Settings['lang'] })}>
        {LANGS.map((l) => (
          <Option key={l} value={l}>
            {LANG_LABELS[l]}
          </Option>
        ))}
      </Select>
    </>
  )
}
