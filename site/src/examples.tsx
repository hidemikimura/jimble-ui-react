// 例（examples/**/*.tsx）を、ページの [data-example] に描く。ドキュメントのページと、iframe の例（frame.tsx）が共有する。
import { StrictMode, type ComponentType } from 'react'
import { createRoot } from 'react-dom/client'

const modules = import.meta.glob<{ default: ComponentType }>('../examples/**/*.tsx')

export async function mountExamples(root: ParentNode = document): Promise<void> {
  const targets = [...root.querySelectorAll<HTMLElement>('[data-example]')]
  await Promise.all(
    targets.map(async (el) => {
      const load = modules[`../examples/${el.dataset.example}.tsx`]
      if (!load) {
        el.textContent = `例が見つかりません: ${el.dataset.example}`
        return
      }
      const { default: Example } = await load()
      createRoot(el).render(
        <StrictMode>
          <Example />
        </StrictMode>,
      )
    }),
  )
}
