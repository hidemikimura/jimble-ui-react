// 配布物のスモークテスト: `npm pack` で作ったタルボールを空のプロジェクトに入れ、利用者と同じ方法で使えるか確かめる。
//   1. Node（ESM）で import でき、サーバー描画（renderToString）で部品を描ける
//   2. exports の各サブパスと CSS を import して、Vite でビルドできる
//   3. 型定義が moduleResolution: bundler と nodenext の両方で解決され、型チェックが通る
//   4. skill（skills/jimble-ui-react/）が同梱されている
// 実行: node scripts/pack-smoke.ts（事前に npm run build が必要）
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const PKG = '@hidemikimura/jimble-ui-react'
const root = resolve(import.meta.dirname, '..')
const work = mkdtempSync(join(tmpdir(), 'jimble-react-smoke-'))
const rootPkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as {
  devDependencies: Record<string, string>
}

function run(cmd: string, args: string[], cwd = work): string {
  try {
    return execFileSync(cmd, args, { cwd, stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8' })
  } catch (e) {
    const err = e as { stdout?: string; stderr?: string }
    throw new Error(`${cmd} ${args.join(' ')} に失敗:\n${err.stdout ?? ''}${err.stderr ?? ''}`, { cause: e })
  }
}
const step = (msg: string) => console.log(`  • ${msg}`)

function install() {
  step('npm pack')
  const packed = run('npm', ['pack', '--pack-destination', work, '--silent'], root).trim().split('\n').pop()!
  step('空のプロジェクトへインストール（React は利用者と同じく、自分で入れる）')
  writeFileSync(join(work, 'package.json'), JSON.stringify({ name: 'smoke', private: true, type: 'module' }))
  const dev = rootPkg.devDependencies
  run('npm', [
    'install',
    '--no-audit',
    '--no-fund',
    '--silent',
    join(work, packed),
    `react@${dev.react}`,
    `react-dom@${dev['react-dom']}`,
    `@types/react@${dev['@types/react']}`,
    `@types/react-dom@${dev['@types/react-dom']}`,
  ])
}

function checkServerRender() {
  step('Node で import し、サーバー描画できる')
  const script = `
    import { createElement as h } from 'react'
    import { renderToString } from 'react-dom/server'
    import { Button, Field, Input, Table, Dialog } from '${PKG}'
    import { check } from '${PKG}/icons'
    import en from '${PKG}/locales/en'
    const html = renderToString(h('div', null,
      h(Button, { variant: 'primary' }, '保存'),
      h(Field, { label: '氏名' }, h(Input, { name: 'name' })),
      h(Table, { label: '注文', columns: [{ key: 'id', label: 'ID' }], rows: [{ id: '1' }] }),
      h(Dialog, { title: '確認', open: false }, '本文'),
    ))
    if (!html.includes('data-jimble="button"') || !html.includes('氏名')) throw new Error('描画の結果が想定と違います: ' + html.slice(0, 200))
    if (!check || en.$locale !== 'en') throw new Error('アイコン・辞書を読み込めません')
  `
  run('node', ['--input-type=module', '-e', script])
}

function checkBundle() {
  step('サブパスと CSS を import して、Vite でビルドできる')
  writeFileSync(join(work, 'index.html'), '<!doctype html><div id="root"></div><script type="module" src="./main.js"></script>')
  writeFileSync(
    join(work, 'main.js'),
    `import { createElement as h } from 'react'
import { createRoot } from 'react-dom/client'
import '${PKG}/styles.css'
import '${PKG}/density.css'
import '${PKG}/themes/ocean.css'
import { Button, Toaster, setLocale } from '${PKG}'
import { CodeEditor } from '${PKG}/code-editor'
import { check } from '${PKG}/icons'
import en from '${PKG}/locales/en'
setLocale(en)
createRoot(document.getElementById('root')).render(
  h('div', null, h(Button, null, 'OK'), h(CodeEditor, { 'aria-label': '本文', language: 'json' }), h(Toaster), String(!!check)),
)
`,
  )
  run('node', [join(root, 'node_modules/vite/bin/vite.js'), 'build', '--outDir', 'out', '--logLevel', 'warn'])
  const assets = readdirSync(join(work, 'out/assets'))
  const css = assets.filter((f) => f.endsWith('.css')).map((f) => readFileSync(join(work, 'out/assets', f), 'utf8')).join('')
  if (!css.includes('--jimble-')) throw new Error('ビルドした CSS に --jimble- の変数がありません')
}

const TYPES_SOURCE = `import { useState } from 'react'
import { Button, Field, Input, Select, Option, Table, toast, setLocale, type Locale, type TableColumn } from '${PKG}'
import { CodeEditor, type CodeEditorHandle } from '${PKG}/code-editor'
import { check, type IconName } from '${PKG}/icons'
import en from '${PKG}/locales/en'

interface Row { id: string; name: string }
const columns: TableColumn<Row>[] = [{ key: 'id', label: 'ID' }, { key: 'name', label: '名前' }]
const locale: Locale = en
setLocale(locale)
toast.success('保存しました')
const name: IconName = 'check'
void [check, name]

export function App() {
  const [value, setValue] = useState('')
  let editor: CodeEditorHandle | null = null
  return (
    <>
      <Field label="氏名"><Input value={value} onValueChange={(v) => setValue(v)} /></Field>
      <Select aria-label="状態" defaultValue="a"><Option value="a">A</Option></Select>
      <Table label="一覧" columns={columns} rows={[{ id: '1', name: 'a' }]} />
      <CodeEditor aria-label="本文" ref={(h) => { editor = h }} />
      <Button variant="primary" onClick={() => editor?.focus()}>保存</Button>
      {/* @ts-expect-error variant は決まった値だけ */}
      <Button variant="nope">x</Button>
    </>
  )
}
`

function checkTypes() {
  writeFileSync(join(work, 'types.tsx'), TYPES_SOURCE)
  for (const [module, moduleResolution] of [
    ['ESNext', 'Bundler'],
    ['NodeNext', 'NodeNext'],
  ]) {
    step(`型定義の解決（moduleResolution: ${moduleResolution}）`)
    writeFileSync(
      join(work, 'tsconfig.json'),
      JSON.stringify({
        compilerOptions: {
          target: 'ES2023',
          module,
          moduleResolution,
          jsx: 'react-jsx',
          lib: ['ES2023', 'DOM', 'DOM.Iterable'],
          strict: true,
          noEmit: true,
          skipLibCheck: false,
        },
        include: ['types.tsx'],
      }),
    )
    run('node', [join(root, 'node_modules/typescript/bin/tsc'), '-p', '.'])
  }
}

function checkSkill() {
  step('skill が同梱されている')
  const dir = join(work, 'node_modules', PKG, 'skills/jimble-ui-react')
  if (!existsSync(join(dir, 'SKILL.md'))) throw new Error('skills/jimble-ui-react/SKILL.md が配布物に入っていません')
  if (readdirSync(join(dir, 'references')).length === 0) throw new Error('skill の references/ が空です')
}

function main() {
  console.log('pack-smoke: 作業ディレクトリ', work)
  if (!existsSync(join(root, 'dist'))) throw new Error('dist がありません。先に npm run build を実行してください。')
  install()
  checkServerRender()
  checkBundle()
  checkTypes()
  checkSkill()
  console.log('pack-smoke OK')
}

try {
  main()
} catch (e) {
  console.error('pack-smoke 失敗:', e instanceof Error ? e.message : e)
  process.exitCode = 1
} finally {
  rmSync(work, { recursive: true, force: true })
}
