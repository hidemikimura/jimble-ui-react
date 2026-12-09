import { useEffect, useState, type ComponentType } from 'react'
import { setLocale } from '../src'
import en from '../src/locales/en'
import ja from '../src/i18n/messages'

// demos/*Demo.tsx を自動で集める（各ファイルは `export const title` と `export default` を持つ）
const modules = import.meta.glob<{ default: ComponentType; title: string }>('./demos/*Demo.tsx', { eager: true })
const demos = Object.entries(modules)
  .map(([path, mod]) => ({ id: path.replace(/^.*\/(\w+)Demo\.tsx$/, '$1').toLowerCase(), title: mod.title, Demo: mod.default }))
  .sort((a, b) => a.title.localeCompare(b.title))

type Density = 'compact' | 'default' | 'comfortable' | 'spacious'

export function App() {
  const [scheme, setScheme] = useState<'light' | 'dark'>('light')
  const [density, setDensity] = useState<Density>('default')
  const [lang, setLang] = useState<'ja' | 'en'>('ja')

  useEffect(() => {
    document.documentElement.dataset.scheme = scheme
  }, [scheme])
  useEffect(() => {
    document.documentElement.dataset.jimbleDensity = density
  }, [density])
  useEffect(() => {
    setLocale(lang === 'en' ? en : ja)
    document.documentElement.lang = lang
  }, [lang])

  return (
    <div className="pg-layout">
      <nav className="pg-nav" aria-label="部品">
        <strong style={{ display: 'block', marginBottom: 8 }}>jimble-ui-react</strong>
        {demos.map((d) => (
          <a key={d.id} href={`#${d.id}`}>
            {d.title}
          </a>
        ))}
      </nav>
      <main className="pg-main">
        <div className="pg-toolbar">
          <label>
            配色{' '}
            <select value={scheme} onChange={(e) => setScheme(e.target.value as 'light' | 'dark')}>
              <option value="light">ライト</option>
              <option value="dark">ダーク</option>
            </select>
          </label>
          <label>
            密度{' '}
            <select value={density} onChange={(e) => setDensity(e.target.value as Density)}>
              <option value="compact">compact</option>
              <option value="default">default</option>
              <option value="comfortable">comfortable</option>
              <option value="spacious">spacious</option>
            </select>
          </label>
          <label>
            言語{' '}
            <select value={lang} onChange={(e) => setLang(e.target.value as 'ja' | 'en')}>
              <option value="ja">日本語</option>
              <option value="en">English</option>
            </select>
          </label>
        </div>
        {demos.map(({ id, title, Demo }) => (
          <section key={id} id={id} className="pg-section">
            <h2>{title}</h2>
            <Demo />
          </section>
        ))}
      </main>
    </div>
  )
}
