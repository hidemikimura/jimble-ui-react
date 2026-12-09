// 公開 API（部品と props）を、ソースの型と JSDoc から読み取る。ドキュメントサイトの API 表と、
// AI 向けの skill の「コンポーネント早見」が、ここを元にそろう。
//
// TypeScript 7 には JS の API が無いので、読み取りだけに TypeScript 5（devDependency の typescript5）を使う。
// 型の検査とビルドは、これまでどおり TypeScript 7。
import { resolve } from 'node:path'
import ts from 'typescript5'

const root = resolve(import.meta.dirname, '../..')
const ENTRIES = [resolve(root, 'src/index.ts'), resolve(root, 'src/components/code-editor/index.ts')]

export interface PropDoc {
  name: string
  type: string
  optional: boolean
  description: string
  default?: string
  deprecated?: string
}

export interface ComponentDoc {
  /** 部品の名前（`Button`） */
  name: string
  /** 読み込み元（`@hidemikimura/jimble-ui-react` か `/code-editor`） */
  module: string
  /** 部品の JSDoc の最初の段落 */
  summary: string
  description: string
  /** 部品自身の props（ネイティブ要素や React から引き継ぐものは除く） */
  props: PropDoc[]
  /** ネイティブ要素の属性も受け取るか */
  inheritsNative: boolean
}

const isOwn = (decl: ts.Declaration) => {
  const file = decl.getSourceFile().fileName
  return file.startsWith(resolve(root, 'src')) && !file.includes('node_modules')
}

const docText = (parts: ts.SymbolDisplayPart[]) => ts.displayPartsToString(parts).trim()

function tagText(symbol: ts.Symbol, checker: ts.TypeChecker, tag: string): string | undefined {
  const found = symbol.getJsDocTags(checker).find((t) => t.name === tag)
  if (!found) return undefined
  return found.text ? docText(found.text) : ''
}

const EMPTY_TYPES = new Set(['undefined', 'never'])

/** 文字列リテラルだけの union（`'sm' | 'md' | 'lg'`）なら、別名ではなく値を並べる */
function literalUnion(type: ts.Type, checker: ts.TypeChecker): string | null {
  const parts = (type.isUnion() ? type.types : [type]).filter((t) => !(t.flags & ts.TypeFlags.Undefined))
  if (parts.length < 2 || !parts.every((t) => t.isStringLiteral())) return null
  return parts.map((t) => checker.typeToString(t)).join(' | ')
}

function typeText(symbol: ts.Symbol, decl: ts.Declaration, checker: ts.TypeChecker): string {
  const type = checker.getTypeOfSymbolAtLocation(symbol, decl)
  const literal = literalUnion(type, checker)
  if (literal) return literal
  // ソースに書いた型（ReactNode・Partial<Record<…>> など）を、そのまま見せる
  const node = (decl as ts.PropertySignature).type
  if (node) return node.getText().replace(/\s+/g, ' ')
  return checker.typeToString(checker.getNonNullableType(type), decl, ts.TypeFormatFlags.NoTruncation)
}

function propDoc(symbol: ts.Symbol, checker: ts.TypeChecker): PropDoc | null {
  const decl = symbol.declarations?.find(isOwn)
  if (!decl) return null
  return {
    name: symbol.name,
    type: typeText(symbol, decl, checker),
    optional: (symbol.flags & ts.SymbolFlags.Optional) !== 0,
    description: docText(symbol.getDocumentationComment(checker)),
    default: tagText(symbol, checker, 'default'),
    deprecated: tagText(symbol, checker, 'deprecated'),
  }
}

function mergeTypes(a: string, b: string): string {
  if (EMPTY_TYPES.has(a)) return b
  if (EMPTY_TYPES.has(b) || a === b) return a
  const parts = [...new Set([...a.split(' | '), ...b.split(' | ')])].filter((t) => !EMPTY_TYPES.has(t))
  const set = new Set(parts)
  if (set.has('false') && set.has('true')) {
    set.delete('false')
    set.delete('true')
    set.add('boolean')
  }
  return [...set].join(' | ')
}

/** union の props は、構成のすべてから集める（Button の `href?: undefined` と `href: string` なら、後者を採る） */
function collectProps(type: ts.Type, checker: ts.TypeChecker): { own: PropDoc[]; inheritsNative: boolean } {
  const byName = new Map<string, PropDoc>()
  let inheritsNative = false
  const parts = type.isUnion() ? type.types : [type]
  for (const part of parts) {
    for (const symbol of checker.getPropertiesOfType(part)) {
      const doc = propDoc(symbol, checker)
      if (!doc) {
        inheritsNative = true
        continue
      }
      const prev = byName.get(doc.name)
      if (!prev) {
        byName.set(doc.name, doc)
        continue
      }
      // union の構成ごとに型が違う prop（Combobox の multiple で value が string / string[] など）は、型を並べる
      byName.set(doc.name, {
        ...prev,
        type: mergeTypes(prev.type, doc.type),
        optional: prev.optional || doc.optional,
        description: prev.description || doc.description,
      })
    }
  }
  return { own: [...byName.values()], inheritsNative }
}

let cache: ComponentDoc[] | null = null

/** 公開している部品（大文字で始まる関数で、`<名前>Props` の型があるもの）を、名前の順に返す */
export function loadComponents(): ComponentDoc[] {
  if (cache) return cache
  const program = ts.createProgram(ENTRIES, {
    jsx: ts.JsxEmit.ReactJSX,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    target: ts.ScriptTarget.ES2022,
    strict: true,
    skipLibCheck: true,
    allowImportingTsExtensions: true,
    noEmit: true,
  })
  const checker = program.getTypeChecker()
  const docs: ComponentDoc[] = []
  for (const entry of ENTRIES) {
    const source = program.getSourceFile(entry)
    if (!source) throw new Error(`読めません: ${entry}`)
    const moduleSymbol = checker.getSymbolAtLocation(source)
    if (!moduleSymbol) continue
    const exports = checker.getExportsOfModule(moduleSymbol)
    const byName = new Map(exports.map((s) => [s.name, s]))
    const module = entry.includes('code-editor') ? '@hidemikimura/jimble-ui-react/code-editor' : '@hidemikimura/jimble-ui-react'
    for (const exp of exports) {
      if (!/^[A-Z]/.test(exp.name)) continue
      const propsSymbol = byName.get(`${exp.name}Props`)
      if (!propsSymbol) continue
      const target = exp.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exp) : exp
      if (!(target.flags & (ts.SymbolFlags.Function | ts.SymbolFlags.Variable))) continue
      const propsTarget = propsSymbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(propsSymbol) : propsSymbol
      const propsType = checker.getDeclaredTypeOfSymbol(propsTarget)
      const { own, inheritsNative } = collectProps(propsType, checker)
      const props = own
        .filter((p) => p.name !== 'key')
        .sort((a, b) => Number(a.optional) - Number(b.optional) || a.name.localeCompare(b.name))
      const description = docText(target.getDocumentationComment(checker))
      docs.push({
        name: exp.name,
        module,
        summary: description.split(/\n\s*\n/)[0]!.replace(/\s*\n\s*/g, ' '),
        description,
        props,
        inheritsNative,
      })
    }
  }
  cache = docs.sort((a, b) => a.name.localeCompare(b.name))
  return cache
}

export function findComponent(name: string): ComponentDoc {
  const doc = loadComponents().find((c) => c.name === name)
  if (!doc) throw new Error(`部品が見つかりません: ${name}`)
  return doc
}
