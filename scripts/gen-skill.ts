// skill（AI 向けの使い方）を生成する。手書きのテンプレート（scripts/skill-template.md）に、
//   {{components}}      … 部品の props（scripts/lib/api.ts）から作る「コンポーネント早見」
//   {{example:<id>}}    … site/examples/<id>.tsx（ドキュメントの動く例）
// を埋め込む。部品ごとの注意書きは scripts/skill-references/<名前>.md に置き、references/<名前>.md に生成する。
// さらに references/api.md（全部品の props の表）と references/dos.md（Do / Don't）を生成する。
// 出力先:
//   skills/jimble-ui-react/          … 利用者が自分のプロジェクトの .claude/skills/ にコピーして使う
//   .claude/skills/jimble-ui-react/  … このリポジトリで開発するときに使う
// SKILL.md は呼び出すたびに全部読み込まれるので短く保ち、詳細は references/ を必要なときだけ読ませる。
// 実行: node scripts/gen-skill.ts [--check]
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { loadComponents, type ComponentDoc } from './lib/api.ts'
import { readDos } from './lib/dos.ts'

const root = resolve(import.meta.dirname, '..')
const OUTPUT_DIRS = ['skills/jimble-ui-react', '.claude/skills/jimble-ui-react']
const SITE_URL = 'https://hidemikimura.github.io/jimble-ui-react'
const GROUP_ORDER = ['枠組み', '表示', '入力', 'オーバーレイ']
const NOTICE = '<!-- 生成物: scripts/gen-skill.ts が作る。直接編集しない。 -->'

interface PageInfo {
  page: string
  title: string
  group: string
  components: string[]
}

/** ドキュメントの部品のページ（content/components/*.md）の題名・分類・`::api` に書いた部品 */
export function loadPages(): PageInfo[] {
  const dir = resolve(root, 'site/content/components')
  return readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const text = readFileSync(resolve(dir, f), 'utf8')
      return {
        page: f.replace(/\.md$/, ''),
        title: /^title:\s*(.+)$/m.exec(text)?.[1]?.trim() ?? f,
        group: /^group:\s*(.+)$/m.exec(text)?.[1]?.trim() ?? 'その他',
        components: [...text.matchAll(/^::api[ \t]+(\S+)/gm)].flatMap((m) => m[1]!.split(',').map((s) => s.trim())),
      }
    })
    .sort((a, b) => a.title.localeCompare(b.title, 'en'))
}

/** 早見の 1 行に出す prop の書き方（`size='sm'|'md'|'lg'`、`disabled`、`onValueChange()`） */
function propLabel(p: ComponentDoc['props'][number]): string {
  if (p.type === 'boolean') return `\`${p.name}\``
  if (/^\(.*\) => /.test(p.type)) return `\`${p.name}()\``
  if (/^'[^']*'( \| '[^']*')+$/.test(p.type.replace(/"/g, "'"))) return `\`${p.name}=${p.type.replace(/"/g, "'").replace(/ \| /g, '|')}\``
  return `\`${p.name}\``
}

const firstSentence = (s: string) => (/^(.+?。)/.exec(s)?.[1] ?? s).replace(/\s*\n\s*/g, ' ')

function components(pages: PageInfo[]): string {
  const docs = new Map(loadComponents().map((c) => [c.name, c]))
  const seen = new Set<string>()
  const out: string[] = []
  for (const group of GROUP_ORDER) {
    const list = pages.filter((p) => p.group === group)
    if (!list.length) continue
    out.push(`### ${group}\n`)
    for (const page of list) {
      for (const name of page.components) {
        const doc = docs.get(name)
        if (!doc) throw new Error(`site/content/components/${page.page}.md の ::api にある部品が見つかりません: ${name}`)
        seen.add(name)
        const required = doc.props.filter((p) => !p.optional && p.name !== 'children').map((p) => `\`${p.name}\``)
        const props = doc.props.filter((p) => p.optional && !['children', 'className', 'classNames'].includes(p.name)).map(propLabel)
        const from = doc.module.endsWith('/code-editor') ? '（別の入口 `/code-editor`）' : ''
        out.push(`- **\`${name}\`**${from} — ${firstSentence(doc.summary)}（ページ: \`${page.page}\`）`)
        if (required.length) out.push(`  - 必須: ${required.join(', ')}`)
        if (props.length) out.push(`  - props: ${props.join(', ')}`)
      }
    }
    out.push('')
  }
  const missing = [...docs.keys()].filter((n) => !seen.has(n))
  if (missing.length) throw new Error(`どのページの ::api にも無い部品があります: ${missing.join(', ')}`)
  return out.join('\n').trimEnd()
}

function example(id: string): string {
  const file = resolve(root, 'site/examples', `${id}.tsx`)
  if (!existsSync(file)) throw new Error(`例が見つかりません: site/examples/${id}.tsx`)
  const source = readFileSync(file, 'utf8')
    .replace(/^\/\/\s*title:.*\n/, '')
    .replace(/^\/\/\s*frame:.*\n/, '')
    .trim()
  return '```tsx\n' + source + '\n```'
}

const expand = (text: string, pages: PageInfo[]) =>
  text
    .replace(/\{\{site\}\}/g, SITE_URL)
    .replace('{{components}}', () => components(pages))
    .replace(/\{\{example:([\w/-]+)\}\}/g, (_, id: string) => example(id))

/** references/api.md: 全部品の props（ドキュメントの API 表と同じ内容） */
function apiReference(pages: PageInfo[]): string {
  const docs = new Map(loadComponents().map((c) => [c.name, c]))
  const cell = (s: string) => s.replace(/\|/g, '\\|').replace(/\s*\n\s*/g, ' ')
  const sections = pages.flatMap((page) =>
    page.components.map((name) => {
      const doc = docs.get(name)!
      const rows = doc.props.map(
        (p) => `| \`${p.name}\`${p.optional ? '' : '（必須）'} | \`${cell(p.type)}\` | ${cell(p.description)} |`,
      )
      return [
        `## ${name}`,
        '',
        `\`import { ${name} } from '${doc.module}'\` — ${SITE_URL}/components/${page.page}/`,
        '',
        doc.summary,
        '',
        rows.length ? ['| prop | 型 | 説明 |', '| --- | --- | --- |', ...rows].join('\n') : '部品自身の props はない。',
        doc.inheritsNative ? '\n表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。' : '',
      ].join('\n')
    }),
  )
  return [
    NOTICE,
    '',
    '# 全部品の props',
    '',
    '部品のソースの型と JSDoc から生成した一覧。ここに無い prop を推測で書かない。',
    '',
    ...sections,
    '',
  ].join('\n')
}

/** references/dos.md: 部品ごとの Do / Don't（site/dos/*.md） */
function dosReference(pages: PageInfo[]): string {
  const sections = pages
    .filter((p) => existsSync(resolve(root, 'site/dos', `${p.page}.md`)))
    .map((p) => {
      const { doItems, dontItems } = readDos(resolve(root, 'site/dos', `${p.page}.md`))
      return [
        `## ${p.title}`,
        '',
        '**Do**',
        '',
        ...doItems.map((i) => `- ${i}`),
        '',
        "**Don't**",
        '',
        ...dontItems.map((i) => `- ${i}`),
      ].join('\n')
    })
  return [NOTICE, '', "# 部品ごとの Do / Don't", '', ...sections, ''].join('\n')
}

/** 出力するファイル（出力先からの相対パス → 内容） */
export function buildSkill(): Map<string, string> {
  const pages = loadPages()
  const files = new Map<string, string>()
  const template = readFileSync(resolve(root, 'scripts/skill-template.md'), 'utf8')
  // front matter の直後に、生成物である旨を入れる
  files.set('SKILL.md', expand(template, pages).replace(/^(---\n[\s\S]*?\n---\n)/, `$1\n${NOTICE}\n`))
  const refDir = resolve(root, 'scripts/skill-references')
  for (const f of readdirSync(refDir).filter((x) => x.endsWith('.md')).sort()) {
    files.set(`references/${f}`, `${NOTICE}\n\n${expand(readFileSync(resolve(refDir, f), 'utf8'), pages)}`)
  }
  files.set('references/api.md', apiReference(pages))
  files.set('references/dos.md', dosReference(pages))
  return files
}

function main() {
  const check = process.argv.includes('--check')
  const files = buildSkill()
  const stale: string[] = []
  for (const dir of OUTPUT_DIRS) {
    const base = resolve(root, dir)
    if (check) {
      for (const [rel, content] of files) {
        const path = resolve(base, rel)
        if (!existsSync(path) || readFileSync(path, 'utf8') !== content) stale.push(`${dir}/${rel}`)
      }
      continue
    }
    rmSync(base, { recursive: true, force: true })
    for (const [rel, content] of files) {
      const path = resolve(base, rel)
      mkdirSync(dirname(path), { recursive: true })
      writeFileSync(path, content)
    }
  }
  if (check && stale.length) {
    console.error(`skill が古くなっています（npm run gen:skill を実行してください）:\n${stale.join('\n')}`)
    process.exit(1)
  }
  console.log(check ? 'skill は最新です' : `skill を生成しました（${files.size} ファイル × ${OUTPUT_DIRS.length} か所）`)
}

if (import.meta.main) main()
