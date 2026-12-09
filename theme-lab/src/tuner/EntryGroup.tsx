// カタログの 1 つのまとまり（折りたたみ）。検索中は開き、合う項目だけを出す
import { Button } from '@hidemikimura/jimble-ui-react'
import type { Group } from '../catalog'
import type { Scheme } from '../scheme'
import { EntryEditor } from './EntryEditor'
import { matchesQuery } from './logic'
import type { TunerStore } from './store'

export interface EntryGroupProps {
  group: Group
  /** 最初のまとまりは、開いておく */
  first: boolean
  query: string
  store: TunerStore
  scheme: Scheme
  onGenerateScale: (group: Group) => void
}

export function EntryGroup({ group, first, query, store, scheme, onGenerateScale }: EntryGroupProps) {
  const entries = group.entries.filter((e) => matchesQuery(e, query))
  if (entries.length === 0) return null
  const searching = query.trim() !== ''
  return (
    <details className="lab-tuner-group" open={searching || first}>
      <summary>
        {group.title} <span className="lab-tuner-count">{entries.length} 件</span>
      </summary>
      {group.note ? <p className="lab-tuner-note">{group.note}</p> : null}
      {group.scale ? (
        <Button size="sm" onClick={() => onGenerateScale(group)}>
          600 の色から段階を作る
        </Button>
      ) : null}
      {entries.map((e) => {
        const compact = !!group.scale || e.name.includes('neutral')
        const layout = e.kind === 'shadow' ? 'lab-tuner-row-stack' : compact ? '' : 'lab-tuner-row-wide'
        return (
          <div key={e.name} className={`lab-tuner-row ${layout}`.trim()}>
            <label className="lab-tuner-label">
              {e.label}
              {e.opt ? '（上級）' : ''}
              {compact ? null : <code>{e.name.replace('--jimble-', '')}</code>}
            </label>
            <EntryEditor group={group} entry={e} store={store} scheme={scheme} />
          </div>
        )
      })}
    </details>
  )
}
