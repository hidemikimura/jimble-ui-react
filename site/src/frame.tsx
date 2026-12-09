// iframe で開く例（AppShell など、画面全体に広がるもの）の入口
import { createRoot } from 'react-dom/client'
import { Toaster } from '@hidemikimura/jimble-ui-react'
import '@hidemikimura/jimble-ui-react/styles.css'
import '@hidemikimura/jimble-ui-react/density.css'
import './site.css'
import { mountExamples } from './examples'
import { EVENT, applySettings, loadSettings } from './settings'

applySettings(loadSettings())
// 親のページで設定を変えたら、同じ値に合わせる（同じオリジンの localStorage を読む）
window.addEventListener('storage', () => applySettings(loadSettings()))
window.addEventListener(EVENT, () => applySettings(loadSettings()))

const toaster = document.createElement('div')
document.body.append(toaster)
createRoot(toaster).render(<Toaster />)

void mountExamples()
