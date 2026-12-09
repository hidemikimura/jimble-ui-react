// ドキュメントのページの入口: 部品の CSS、設定、ヘッダーの設定、動く例、アイコンの一覧、コードのコピー
import { createRoot } from 'react-dom/client'
import { Icon, Toaster, type IconDef } from '@hidemikimura/jimble-ui-react'
import '@hidemikimura/jimble-ui-react/styles.css'
import '@hidemikimura/jimble-ui-react/density.css'
import './site.css'
import { mountExamples } from './examples'
import { applySettings, loadSettings } from './settings'
import { Tools } from './Tools'

applySettings(loadSettings())

const tools = document.getElementById('site-tools')
if (tools) createRoot(tools).render(<Tools />)

// 例の中の toast() が出る場所（1 ページに 1 つ）
const toaster = document.createElement('div')
document.body.append(toaster)
createRoot(toaster).render(<Toaster />)

void mountExamples()

// アイコンの一覧（::icons）
// アイコン全部を読むので、一覧のあるページだけで読み込む
const iconTargets = document.querySelectorAll<HTMLElement>('[data-icon]')
if (iconTargets.length) {
  void import('@hidemikimura/jimble-ui-react/icons').then((icons) => {
    for (const el of iconTargets) {
      const def = (icons as Record<string, unknown>)[el.dataset.icon ?? '']
      if (def && typeof def === 'object') createRoot(el).render(<Icon icon={def as IconDef} size="lg" />)
    }
  })
}

// 例のソースのコピー
document.addEventListener('click', async (e) => {
  const button = (e.target as Element).closest<HTMLButtonElement>('[data-copy]')
  if (!button) return
  const source = button.parentElement?.querySelector<HTMLTemplateElement>('template[data-source]')
  if (!source) return
  try {
    await navigator.clipboard.writeText(source.innerHTML.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&'))
    button.textContent = 'コピーしました'
  } catch {
    button.textContent = 'コピーできませんでした'
  }
  setTimeout(() => (button.textContent = 'コピー'), 2000)
})
