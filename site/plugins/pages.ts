// content/**/*.md と examples/**/*.tsx から、静的な HTML ページを生成する（元の jimble-ui の site と同じ作り）。
// 生成先は site/ 直下（index.html, guide/*/index.html, components/*/index.html, frames/**）。git 管理外。
//
// Markdown の中で使える指示（行頭に 1 つだけ書く）:
//   ::example <部品>/<名前>   … examples/<部品>/<名前>.tsx を、動く例とソースで出す
//   ::api <部品名>[,<部品名>…] … 部品の props の表（ソースの型と JSDoc から。scripts/lib/api.ts）
//   ::dos <部品>              … dos/<部品>.md の Do / Don't
//   ::icons                   … アイコンの一覧
// リンクは、ページからの相対パスで書く（`../../guide/forms/`）。GitHub Pages のサブパスでも、そのまま動く。
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import matter from 'gray-matter'
import MarkdownIt from 'markdown-it'
import { createHighlighter, type Highlighter } from 'shiki'
import { findComponent, type ComponentDoc } from '../../scripts/lib/api.ts'
import { readDos } from '../../scripts/lib/dos.ts'

type Md = InstanceType<typeof MarkdownIt>

const siteRoot = resolve(import.meta.dirname, '..')
const repoRoot = resolve(siteRoot, '..')
const LANGS = ['tsx', 'ts', 'css', 'bash', 'json', 'html']
// コントラスト比が高いテーマ（WCAG AA を満たすため）。ライトとダークの両方の色を出し、light-dark() で切り替える
const THEMES = { light: 'github-light-high-contrast', dark: 'github-dark-high-contrast' }
const GENERATED = ['index.html', 'guide', 'components', 'frames']
const REPO_URL = 'https://github.com/hidemikimura/jimble-ui-react'

interface Page {
  src: string
  out: string // site からの相対パス
  title: string
  section: 'top' | 'guide' | 'components'
  group: string
  order: number
  description: string
  body: string
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

let highlighter: Highlighter
const highlight = (code: string, lang: string) =>
  highlighter.codeToHtml(code.replace(/\n$/, ''), {
    lang: LANGS.includes(lang) ? lang : 'text',
    themes: THEMES,
    defaultColor: 'light-dark()',
  })

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f)
    return statSync(p).isDirectory() ? walk(p) : [p]
  })
}

// ---- API 表 ------------------------------------------------------------------------------
const code = (s: string) => `<code>${esc(s)}</code>`
const table = (label: string, head: string[], rows: string[][]) =>
  `<div class="table-wrap" tabindex="0" role="region" aria-label="${esc(label)}（横スクロール可）"><table><thead><tr>${head
    .map((h) => `<th scope="col">${h}</th>`)
    .join('')}</tr></thead><tbody>${rows
    .map((r) => `<tr>${r.map((c, i) => (i === 0 ? `<th scope="row">${c}</th>` : `<td>${c}</td>`)).join('')}</tr>`)
    .join('')}</tbody></table></div>`

function apiHtml(doc: ComponentDoc, md: Md): string {
  const rows = doc.props.map((p) => [
    code(p.name) + (p.optional ? '' : ' <small class="required">必須</small>'),
    code(p.type),
    md.renderInline(
      [p.deprecated !== undefined ? `**非推奨。** ${p.deprecated}` : '', p.description, p.default ? `既定: \`${p.default}\`` : '']
        .filter(Boolean)
        .join(' '),
    ),
  ])
  const native = doc.inheritsNative
    ? '<p class="api-note">表にない props（<code>id</code>・<code>aria-*</code>・イベントなど）は、ネイティブの要素に渡ります。</p>'
    : ''
  const importLine = `<p class="api-import">${code(`import { ${doc.name} } from '${doc.module}'`)}</p>`
  const body = rows.length ? table(`${doc.name} の props の表`, ['prop', '型', '説明'], rows) : '<p>部品自身の props はありません。</p>'
  return `<h3 id="api-${doc.name.toLowerCase()}">${doc.name}</h3>${importLine}${body}${native}`
}

// ---- アイコン ------------------------------------------------------------------------------
function iconsHtml(): string {
  const names = readdirSync(resolve(repoRoot, 'icons/svg'))
    .filter((f) => f.endsWith('.svg'))
    .map((f) => f.replace(/\.svg$/, ''))
    .sort()
  const camel = (n: string) => n.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase())
  return (
    `<ul class="icon-grid" aria-label="アイコンの一覧">` +
    names.map((n) => `<li><span data-icon="${camel(n)}"></span><code>${camel(n)}</code></li>`).join('') +
    `</ul>`
  )
}

// ---- Do / Don't ----------------------------------------------------------------------------
function dosHtml(name: string, md: Md): string {
  const { doItems, dontItems } = readDos(resolve(siteRoot, 'dos', `${name}.md`))
  const col = (cls: string, heading: string, items: string[]) =>
    `<section class="dos-col ${cls}" aria-labelledby="${cls}"><h3 id="${cls}">${heading}</h3>` +
    md.render(items.map((i) => `- ${i}`).join('\n')) +
    `</section>`
  return `<div class="dos">${col('dos-do', 'Do（こうする）', doItems)}${col('dos-dont', "Don't（避ける）", dontItems)}</div>`
}

// ---- 例 ----------------------------------------------------------------------------------
// ファイルの先頭に `// title: 見出し` を書く。ビューポート全体に依存する例（AppShell など）は
// `// frame: 高さ(px)` も書くと、単体のページ（frames/<id>/）として生成し、iframe で表示する。
const frames = new Map<string, string>()

/** 例のソースから、見出し・枠の指示を取り除いた、利用者に見せる部分 */
export function parseExample(raw: string): { title?: string; frame: number; source: string } {
  let rest = raw
  const take = (re: RegExp) => {
    const m = re.exec(rest)
    if (m) rest = rest.slice(m[0].length)
    return m?.[1]
  }
  const title = take(/^\/\/\s*title:\s*(.+?)\s*\n/)
  const frame = Number(take(/^\/\/\s*frame:\s*(\d+)\s*\n/) ?? 0)
  return { title, frame, source: rest.trim() }
}

function exampleHtml(id: string, fromDir: string): string {
  const file = resolve(siteRoot, 'examples', `${id}.tsx`)
  if (!existsSync(file)) throw new Error(`例が見つかりません: examples/${id}.tsx`)
  const { title = id, frame, source } = parseExample(readFileSync(file, 'utf8'))
  let preview = `<div class="example-preview" data-example="${esc(id)}"></div>`
  if (frame) {
    const out = `frames/${id}/index.html`
    frames.set(
      out,
      `<!doctype html>\n<html lang="ja">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${esc(title)}</title>\n<script type="module" src="/src/frame.tsx"></script>\n</head>\n<body class="frame">\n<div data-example="${esc(id)}"></div>\n</body>\n</html>\n`,
    )
    const src = relative(fromDir, dirname(out)).replace(/\\/g, '/') + '/'
    preview =
      `<div class="example-preview">` +
      `<iframe src="${src}" title="${esc(title)}のプレビュー" loading="lazy" style="height:${frame}px"></iframe>` +
      `<p class="frame-link"><a href="${src}" target="_blank" rel="noopener">別のタブで開く</a>（画面の幅を変えて確かめられます）</p>` +
      `</div>`
  }
  return (
    `<section class="example" aria-label="${esc(title)}">` +
    `<h3 class="example-title">${esc(title)}</h3>` +
    preview +
    `<details class="example-source"><summary>コード</summary>` +
    `<button type="button" class="copy" data-copy>コピー</button>` +
    `<template data-source>${esc(source)}</template>` +
    highlight(source, 'tsx') +
    `</details></section>`
  )
}

// ---- ページ ------------------------------------------------------------------------------
function loadPages(): Page[] {
  const dir = resolve(siteRoot, 'content')
  return walk(dir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const rel = relative(dir, f).replace(/\\/g, '/')
      const { data, content } = matter(readFileSync(f, 'utf8'))
      const isTop = rel === 'index.md'
      return {
        src: rel,
        out: isTop ? 'index.html' : `${rel.replace(/\.md$/, '')}/index.html`,
        title: String(data.title ?? rel),
        section: isTop ? 'top' : rel.startsWith('components/') ? 'components' : 'guide',
        group: String(data.group ?? ''),
        order: Number(data.order ?? 100),
        description: String(data.description ?? ''),
        body: content,
      } satisfies Page
    })
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title, 'ja'))
}

// 部品のページのサイドバーの分類（content/components/*.md の group。無いものは「その他」）
const GROUP_ORDER = ['枠組み', '表示', '入力', 'オーバーレイ', 'その他']

function nav(pages: Page[], page: Page, href: (out: string) => string): string {
  const link = (p: Page) =>
    `<li><a href="${href(p.out)}"${p === page ? ' aria-current="page"' : ''}>${esc(p.title)}</a></li>`
  const guide = pages.filter((p) => p.section === 'guide')
  const components = pages.filter((p) => p.section === 'components')
  const groups = GROUP_ORDER.map((g) => [g, components.filter((p) => (p.group || 'その他') === g)] as const)
    .filter(([, list]) => list.length)
    .map(
      ([g, list]) =>
        `<h3>${esc(g)}</h3><ul>${[...list].sort((a, b) => a.title.localeCompare(b.title, 'en')).map(link).join('')}</ul>`,
    )
  return `<nav class="site-nav" aria-label="ドキュメント"><h2>ガイド</h2><ul>${guide.map(link).join('')}</ul><h2>コンポーネント</h2>${groups.join('')}</nav>`
}

function render(page: Page, pages: Page[], md: Md): string {
  const here = dirname(page.out)
  const href = (out: string) => {
    const r = relative(here, dirname(out)).replace(/\\/g, '/')
    return r === '' ? './' : `${r}/`
  }
  const source = page.body.replace(
    /^::(example|api|dos|icons)(?:[ \t]+(\S+))?[ \t]*$/gm,
    (_: string, kind: string, arg?: string) => `\n<div data-directive="${kind}" data-arg="${arg ?? ''}"></div>\n`,
  )
  const body = md.render(source).replace(
    /<div data-directive="(\w+)" data-arg="([^"]*)"><\/div>/g,
    (_, kind: string, arg: string) => {
      if (kind === 'example') return exampleHtml(arg, here)
      if (kind === 'dos') return dosHtml(arg, md)
      if (kind === 'icons') return iconsHtml()
      return arg
        .split(',')
        .map((name) => apiHtml(findComponent(name.trim()), md))
        .join('\n')
    },
  )
  const home = href('index.html')
  const title = page.section === 'top' ? 'jimble-ui-react' : `${page.title} | jimble-ui-react`
  return `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(page.description)}">
<script>try{document.documentElement.style.colorScheme=localStorage.getItem('docs-scheme')||'light dark'}catch{document.documentElement.style.colorScheme='light dark'}</script>
<script type="module" src="/src/main.tsx"></script>
</head>
<body>
<a class="skip" href="#main">本文へ移動</a>
<header class="site-header">
<a class="brand" href="${home}">jimble-ui-react</a>
<div class="site-tools" id="site-tools"></div>
<a class="repo" href="${REPO_URL}">GitHub</a>
</header>
<div class="site-body">
${nav(pages, page, href)}
<main id="main" class="content">
<h1>${esc(page.title)}</h1>
${page.description && page.section !== 'top' ? `<p class="lead">${esc(page.description)}</p>` : ''}
${body}
</main>
</div>
</body>
</html>
`
}

/** ページを生成して、Vite の入力（ページ名 → ファイル）を返す */
export async function generatePages(): Promise<Record<string, string>> {
  highlighter ??= await createHighlighter({ themes: Object.values(THEMES), langs: LANGS })
  const md = new MarkdownIt({
    html: true,
    linkify: false,
    highlight: (str, lang) => highlight(str, lang),
  })
  for (const g of GENERATED) rmSync(resolve(siteRoot, g), { recursive: true, force: true })
  frames.clear()
  const pages = loadPages()
  const input: Record<string, string> = {}
  const rendered = new Map<string, string>()
  for (const page of pages) {
    const out = resolve(siteRoot, page.out)
    const html = render(page, pages, md)
    rendered.set(page.out, html)
    mkdirSync(dirname(out), { recursive: true })
    writeFileSync(out, html)
    input[page.out.replace(/\/?index\.html$/, '') || 'index'] = out
  }
  for (const [rel, html] of frames) {
    const out = resolve(siteRoot, rel)
    mkdirSync(dirname(out), { recursive: true })
    writeFileSync(out, html)
    input[rel.replace(/\/index\.html$/, '')] = out
  }
  const broken = brokenLinks(rendered, new Set([...rendered.keys(), ...frames.keys()]))
  if (broken.length) throw new Error(`リンク先のページがありません:\n${broken.join('\n')}`)
  return input
}

/** サイトの中への相対リンクのうち、生成したページに無いもの（`ページ: リンク`） */
export function brokenLinks(rendered: Map<string, string>, outs: Set<string>): string[] {
  const broken: string[] = []
  for (const [out, html] of rendered) {
    for (const [, href] of html.matchAll(/<a\s[^>]*?href="([^"]+)"/g)) {
      if (/^([a-z]+:|#|\/\/)/i.test(href!)) continue
      const path = href!.replace(/[#?].*$/, '')
      const target = join(dirname(out), path, path.endsWith('.html') ? '' : 'index.html').replace(/\\/g, '/')
      if (!outs.has(target)) broken.push(`${out}: ${href}`)
    }
  }
  return broken
}
