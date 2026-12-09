// 出発点（既製のテーマ・余白の段階）の選択
import { Field, Option, Select } from '@hidemikimura/jimble-ui-react'
import type { Preset } from '../presets'
import type { PresetKind } from './store'

const NONE_LABEL = '使わない（いまの theme.css）'

export interface StartingPointsProps {
  themes: readonly Preset[]
  densities: readonly Preset[]
  themeChoice: string
  densityChoice: string
  onChoose: (kind: PresetKind, name: string) => void
}

export function StartingPoints({ themes, densities, themeChoice, densityChoice, onChoose }: StartingPointsProps) {
  return (
    <div className="lab-tuner-start" role="group" aria-label="出発点">
      <PresetField
        label="既製のテーマから始める"
        fallbackHint="主色・灰色・角丸を、そのテーマの値にする"
        presets={themes}
        choice={themeChoice}
        onChoose={(name) => onChoose('theme', name)}
      />
      <PresetField
        label="余白の段階"
        fallbackHint="余白の基準と、ボタン・入力欄の高さを、その段階の値にする"
        presets={densities}
        choice={densityChoice}
        onChoose={(name) => onChoose('density', name)}
      />
    </div>
  )
}

interface PresetFieldProps {
  label: string
  fallbackHint: string
  presets: readonly Preset[]
  choice: string
  onChoose: (name: string) => void
}

function PresetField({ label, fallbackHint, presets, choice, onChoose }: PresetFieldProps) {
  return (
    <Field label={label} hint={presets.find((p) => p.name === choice)?.description ?? fallbackHint}>
      <Select size="sm" placeholder={NONE_LABEL} value={choice} onValueChange={onChoose}>
        <Option value="">{NONE_LABEL}</Option>
        {presets.map((p) => (
          <Option key={p.name} value={p.name}>
            {p.name}
          </Option>
        ))}
      </Select>
    </Field>
  )
}
