// CodeEditor の変数の書式（variables.ts）。元の tests/unit/code-editor-variables.test.ts の移植
import { describe, expect, it } from 'vitest'
import { filterVariables, findVariables, variableQuery, variableRegExp, variableToken } from './variables'

const vars = [
  { name: 'customer_name', label: '顧客名' },
  { name: 'order.id', label: '注文番号', description: '#10001 の形式' },
  { name: 'shop_url' },
]

describe('variableToken', () => {
  it('wraps the name with the delimiters', () => {
    expect(variableToken('customer_name', '{{', '}}')).toBe('{{customer_name}}')
    expect(variableToken('x', '${', '}')).toBe('${x}')
  })
})

describe('findVariables', () => {
  it('returns positions and names, allowing spaces inside the delimiters', () => {
    const text = 'こんにちは {{customer_name}} 様。注文 {{ order.id }} を受け付けました'
    expect(findVariables(text, '{{', '}}')).toEqual([
      { from: 6, to: 23, name: 'customer_name' },
      { from: 29, to: 43, name: 'order.id' },
    ])
  })

  it('handles delimiters that contain regexp metacharacters', () => {
    expect(findVariables('値は ${price} 円', '${', '}')).toEqual([{ from: 3, to: 11, name: 'price' }])
  })

  it('ignores unclosed tokens and names with invalid characters', () => {
    expect(findVariables('{{customer_name', '{{', '}}')).toEqual([])
    expect(findVariables('{{顧客 名}}', '{{', '}}')).toEqual([])
    expect(findVariables('{{}}', '{{', '}}')).toEqual([])
  })

  it('creates a fresh global regexp each time (no shared lastIndex)', () => {
    const a = variableRegExp('{{', '}}')
    const b = variableRegExp('{{', '}}')
    expect(a).not.toBe(b)
    expect(a.flags).toContain('g')
  })
})

describe('variableQuery', () => {
  it('returns the opening position and typed text when an unclosed opener precedes the cursor', () => {
    expect(variableQuery('件名: {{cust', '{{', '}}')).toEqual({ from: 4, query: 'cust' })
    expect(variableQuery('件名: {{', '{{', '}}')).toEqual({ from: 4, query: '' })
    // 日本語（ラベル）で探せる
    expect(variableQuery('{{顧客', '{{', '}}')).toEqual({ from: 0, query: '顧客' })
  })

  it('returns null when closed, spanning whitespace or newlines, or without an opener', () => {
    expect(variableQuery('{{customer_name}} ', '{{', '}}')).toBeNull()
    expect(variableQuery('{{cust\nomer', '{{', '}}')).toBeNull()
    expect(variableQuery('{{cust omer', '{{', '}}')).toBeNull()
    expect(variableQuery('件名', '{{', '}}')).toBeNull()
  })
})

describe('filterVariables', () => {
  it('matches by name or label, ignoring width and kana differences', () => {
    expect(filterVariables(vars, 'cust').map((v) => v.name)).toEqual(['customer_name'])
    expect(filterVariables(vars, '顧客').map((v) => v.name)).toEqual(['customer_name'])
    expect(filterVariables(vars, 'ＯＲＤＥＲ').map((v) => v.name)).toEqual(['order.id'])
  })

  it('returns every variable for an empty query', () => {
    expect(filterVariables(vars, '')).toHaveLength(3)
  })
})
