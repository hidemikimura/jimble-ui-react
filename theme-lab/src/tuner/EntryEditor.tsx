// 値の種類ごとの入力欄（色・長さ・数・影・太さ・選択肢・文字）
import { Button, Option, Select } from '@hidemikimura/jimble-ui-react'
import { SHADOW_PRESETS, WEIGHTS, type Entry, type Group } from '../catalog'
import { isTransparentVar, varHex } from '../color'
import type { Scheme } from '../scheme'
import { ColorPicker } from './ColorPicker'
import { CommitInput } from './CommitInput'
import { pickedColorValue } from './logic'
import type { TunerStore } from './store'

/** いまの値（var() は、解決された値になる）。宣言されていなければ、空 */
const current = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim()

export interface EntryEditorProps {
  group: Group
  entry: Entry
  store: TunerStore
  scheme: Scheme
}

export function EntryEditor({ group, entry, store, scheme }: EntryEditorProps) {
  const now = current(entry.name)
  const aria = `${group.title} ${entry.label}`
  const set = (value: string) => store.set(entry.name, value)
  const setColor = (value: string) => store.setColor(entry.name, value, { scale: !!group.scale, scheme })

  switch (entry.kind) {
    case 'color': {
      const clear = !!now && isTransparentVar(entry.name)
      const picker = (
        <ColorPicker
          size="sm"
          aria-label={aria}
          value={now && !clear ? varHex(entry.name) : ''}
          onCommit={(picked) => setColor(pickedColorValue(entry, picked))}
        />
      )
      if (!entry.transparent) return picker
      // 色選択は透明度を持たないので、透明にするボタンを添える（すでに透明のときは押せない）
      return (
        <div className="lab-tuner-with-clear">
          {picker}
          <Button size="sm" aria-label={`${aria}を透明にする`} disabled={clear} onClick={() => setColor('transparent')}>
            透明
          </Button>
        </div>
      )
    }
    case 'weight':
      return <ChoiceSelect aria={aria} choices={WEIGHTS} now={now} onChange={set} />
    case 'select':
      return <ChoiceSelect aria={aria} choices={entry.options ?? []} now={now} onChange={set} />
    case 'shadow':
      return (
        <div className="lab-tuner-stacked">
          <Select
            size="sm"
            aria-label={`${aria}（プリセット）`}
            placeholder="プリセットから選ぶ"
            value=""
            onValueChange={(v) => v && set(v)}
          >
            {SHADOW_PRESETS.map(([label, v]) => (
              <Option key={v} value={v}>
                {label}
              </Option>
            ))}
          </Select>
          <CommitInput
            size="sm"
            aria-label={aria}
            value={now}
            placeholder="例: 0 4px 12px rgb(0 0 0 / 0.15)"
            onCommit={set}
          />
        </div>
      )
    default:
      return <CommitInput size="sm" aria-label={aria} value={now} placeholder={entry.hint ?? '（既定）'} onCommit={set} />
  }
}

interface ChoiceSelectProps {
  aria: string
  choices: readonly string[]
  now: string
  onChange: (value: string) => void
}

function ChoiceSelect({ aria, choices, now, onChange }: ChoiceSelectProps) {
  return (
    <Select
      size="sm"
      aria-label={aria}
      placeholder="（既定）"
      value={choices.includes(now) ? now : ''}
      onValueChange={onChange}
    >
      {choices.map((c) => (
        <Option key={c} value={c}>
          {c}
        </Option>
      ))}
    </Select>
  )
}
