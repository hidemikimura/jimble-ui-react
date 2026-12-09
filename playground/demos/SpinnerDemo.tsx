import { Spinner } from '../../src'

export const title = 'Spinner'

export default function SpinnerDemo() {
  return (
    <div className="pg-row">
      <Spinner size="sm" />
      <Spinner />
      <Spinner size="lg" variant="primary" />
      <span style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
        <Spinner size="sm" decorative /> 読み込み中…
      </span>
    </div>
  )
}
