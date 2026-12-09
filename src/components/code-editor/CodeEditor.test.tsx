import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef, StrictMode, useState } from 'react'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { EditorView } from '@codemirror/view'
import { startCompletion } from '@codemirror/autocomplete'
import { undo } from '@codemirror/commands'
import { Field } from '../field/Field'
import { CodeEditor, type CodeEditorHandle } from './index'

// jsdom の Range には座標の API が無い（CodeMirror が測るときに呼ぶ）。このテストの中だけで補う
beforeAll(() => {
  const emptyRects = () => Object.assign([], { item: () => null }) as unknown as DOMRectList
  const zeroRect = () => new DOMRect(0, 0, 0, 0)
  Range.prototype.getClientRects ??= emptyRects
  Range.prototype.getBoundingClientRect ??= zeroRect
})

const VARIABLES = [
  { name: 'customer_name', label: '顧客名' },
  { name: 'order.id', label: '注文番号', description: '#10001 の形式' },
  { name: 'shop_url' },
]

const content = (container: HTMLElement) => container.querySelector<HTMLElement>('.cm-content')!
const chips = (container: HTMLElement) => [...container.querySelectorAll<HTMLElement>('[data-part~="variable"]')]
const options = (container: HTMLElement) =>
  [...container.querySelectorAll('.cm-tooltip-autocomplete [role="option"]')].map(
    (o) => o.querySelector('.cm-completionLabel')!.textContent,
  )

/** 利用者の入力の代わりに、カーソルの位置へ文字を挿入する（jsdom では contenteditable の入力を再現できない） */
async function typeInto(view: EditorView, text: string) {
  await act(async () => {
    const { from, to } = view.state.selection.main
    view.dispatch({
      changes: { from, to, insert: text },
      selection: { anchor: from + text.length },
      userEvent: 'input.type',
    })
  })
}

describe('CodeEditor', () => {
  it('mounts a CodeMirror editor inside a jimble root with the initial value', () => {
    const { container } = render(<CodeEditor aria-label="本文" defaultValue="初期" className="extra" />)
    const root = container.firstElementChild!
    expect(root).toHaveAttribute('data-jimble', 'code-editor')
    expect(root).toHaveClass('jimble', 'extra')
    expect(root.querySelectorAll('.cm-editor')).toHaveLength(1)
    expect(content(container)).toHaveTextContent('初期')
    const textbox = screen.getByRole('textbox', { name: '本文' })
    expect(textbox).toBe(content(container))
    expect(textbox).toHaveAttribute('aria-multiline', 'true')
  })

  it('creates exactly one editor under StrictMode and destroys it on unmount', () => {
    const { container, unmount } = render(
      <StrictMode>
        <CodeEditor aria-label="本文" defaultValue="x" />
      </StrictMode>,
    )
    expect(container.querySelectorAll('.cm-editor')).toHaveLength(1)
    unmount()
    expect(container.querySelectorAll('.cm-editor')).toHaveLength(0)
  })

  it('exposes the EditorView, focus and insertVariable through ref', async () => {
    const ref = createRef<CodeEditorHandle>()
    const onValueChange = vi.fn()
    const { container } = render(
      <CodeEditor ref={ref} aria-label="本文" defaultValue="こんにちは 様" variables={VARIABLES} onValueChange={onValueChange} />,
    )
    const view = ref.current!.view!
    expect(view.dom.parentElement).toHaveAttribute('data-part', 'editor')
    act(() => view.dispatch({ selection: { anchor: 6 } }))
    await act(async () => ref.current!.insertVariable('customer_name'))
    expect(view.state.doc.toString()).toBe('こんにちは {{customer_name}}様')
    expect(onValueChange).toHaveBeenLastCalledWith('こんにちは {{customer_name}}様')
    expect(chips(container).map((c) => c.textContent)).toEqual(['顧客名'])
    expect(container.contains(document.activeElement)).toBe(true)
  })

  it('calls onValueChange for user edits and submits the value through name', async () => {
    const ref = createRef<CodeEditorHandle>()
    const onValueChange = vi.fn()
    render(
      <form data-testid="form">
        <CodeEditor ref={ref} name="body" aria-label="本文" defaultValue="初期" onValueChange={onValueChange} />
      </form>,
    )
    const view = ref.current!.view!
    act(() => view.dispatch({ selection: { anchor: view.state.doc.length } }))
    await typeInto(view, '追記')
    expect(onValueChange).toHaveBeenCalledWith('初期追記')
    const form = screen.getByTestId('form') as HTMLFormElement
    expect(Object.fromEntries(new FormData(form))).toEqual({ body: '初期追記' })
  })

  it('resets to defaultValue when the form is reset', async () => {
    const ref = createRef<CodeEditorHandle>()
    render(
      <form data-testid="form">
        <CodeEditor ref={ref} name="body" aria-label="本文" defaultValue="初期" />
      </form>,
    )
    const view = ref.current!.view!
    await typeInto(view, 'X')
    const form = screen.getByTestId('form') as HTMLFormElement
    await act(async () => {
      form.reset()
      await new Promise((r) => setTimeout(r, 10))
    })
    expect(view.state.doc.toString()).toBe('初期')
    expect(Object.fromEntries(new FormData(form))).toEqual({ body: '初期' })
  })

  it('works controlled: external value updates the doc without calling onValueChange or polluting history', async () => {
    const ref = createRef<CodeEditorHandle>()
    const onValueChange = vi.fn()
    const { rerender } = render(<CodeEditor ref={ref} aria-label="本文" value="A" onValueChange={onValueChange} />)
    const view = ref.current!.view!
    rerender(<CodeEditor ref={ref} aria-label="本文" value={'1 行目\n2 行目'} onValueChange={onValueChange} />)
    expect(view.state.doc.toString()).toBe('1 行目\n2 行目')
    expect(view.state.doc.lines).toBe(2)
    expect(onValueChange).not.toHaveBeenCalled()
    act(() => {
      undo(view)
    })
    expect(view.state.doc.toString()).toBe('1 行目\n2 行目')
  })

  it('keeps the cursor when the controlled parent accepts the edit (no loop)', async () => {
    const ref = createRef<CodeEditorHandle>()
    const renders = vi.fn()
    function Controlled() {
      const [value, setValue] = useState('ab')
      renders()
      return <CodeEditor ref={ref} aria-label="本文" value={value} onValueChange={setValue} />
    }
    render(<Controlled />)
    const view = ref.current!.view!
    act(() => view.dispatch({ selection: { anchor: 1 } }))
    const before = renders.mock.calls.length
    await typeInto(view, 'X')
    expect(view.state.doc.toString()).toBe('aXb')
    expect(view.state.selection.main.head).toBe(2)
    expect(renders.mock.calls.length - before).toBeLessThanOrEqual(2)
  })

  it('reverts the doc when the controlled parent rejects the edit', async () => {
    const ref = createRef<CodeEditorHandle>()
    const onValueChange = vi.fn()
    render(<CodeEditor ref={ref} aria-label="本文" value="固定" onValueChange={onValueChange} />)
    const view = ref.current!.view!
    await typeInto(view, 'X')
    expect(onValueChange).toHaveBeenCalledWith('X固定')
    expect(view.state.doc.toString()).toBe('固定')
  })

  it('calls onCommit when focus leaves after a change', async () => {
    const ref = createRef<CodeEditorHandle>()
    const onCommit = vi.fn()
    render(
      <div>
        <CodeEditor ref={ref} aria-label="本文" onCommit={onCommit} />
        <input aria-label="次" />
      </div>,
    )
    const view = ref.current!.view!
    act(() => view.focus())
    await typeInto(view, 'abc')
    expect(onCommit).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole('textbox', { name: '次' }))
    await waitFor(() => expect(onCommit).toHaveBeenCalledWith('abc'))
    expect(onCommit).toHaveBeenCalledTimes(1)
  })

  it('does not bind Tab (focus can leave the editor)', async () => {
    const ref = createRef<CodeEditorHandle>()
    render(
      <div>
        <CodeEditor ref={ref} aria-label="本文" />
        <input aria-label="次" />
      </div>,
    )
    act(() => ref.current!.focus())
    await userEvent.tab()
    expect(screen.getByRole('textbox', { name: '次' })).toHaveFocus()
    expect(ref.current!.view!.state.doc.toString()).toBe('')
  })

  it('is not editable or submitted when disabled; readOnly stays focusable but rejects edits', async () => {
    const readRef = createRef<CodeEditorHandle>()
    const { container } = render(
      <form data-testid="form">
        <CodeEditor name="a" defaultValue="A" disabled aria-label="A" />
        <CodeEditor ref={readRef} name="b" defaultValue="B" readOnly aria-label="B" variables={VARIABLES} />
      </form>,
    )
    const [a, b] = [...container.querySelectorAll<HTMLElement>('.cm-content')]
    expect(a).toHaveAttribute('contenteditable', 'false')
    expect(a).toHaveAttribute('aria-disabled', 'true')
    expect(a!.closest('[data-jimble]')).toHaveAttribute('data-disabled')
    expect(b).toHaveAttribute('aria-readonly', 'true')
    expect(b).toHaveAttribute('contenteditable', 'true')
    expect(b!.closest('[data-jimble]')).toHaveAttribute('data-readonly')
    expect(Object.fromEntries(new FormData(screen.getByTestId('form') as HTMLFormElement))).toEqual({ b: 'B' })
    const view = readRef.current!.view!
    expect(view.state.readOnly).toBe(true)
    await act(async () => readRef.current!.insertVariable('customer_name'))
    expect(view.state.doc.toString()).toBe('B')
    // 読み取り専用では、Ctrl+Space でも候補を開かない
    act(() => {
      view.focus()
      startCompletion(view)
    })
    await new Promise((r) => setTimeout(r, 100))
    expect(options(container)).toHaveLength(0)
  })

  it('shows a placeholder when empty', () => {
    const { container } = render(<CodeEditor aria-label="本文" placeholder="本文を入力" />)
    expect(container.querySelector('.cm-placeholder')).toHaveTextContent('本文を入力')
  })

  it('updates placeholder and line numbers when props change', () => {
    const { container, rerender } = render(<CodeEditor aria-label="本文" defaultValue={'1\n2\n3'} />)
    expect(container.querySelector('.cm-gutters')).toBeNull()
    rerender(<CodeEditor aria-label="本文" defaultValue={'1\n2\n3'} lineNumbers rows={8} />)
    const numbers = [...container.querySelectorAll('.cm-lineNumbers .cm-gutterElement')].map((n) => n.textContent)
    expect(numbers).toContain('3')
    expect(container.firstElementChild).toHaveStyle({ '--_rows': '8' })
  })

  it('uses the mono font variable for code languages and loads highlighting lazily', async () => {
    const text = render(<CodeEditor aria-label="本文" />)
    expect(text.container.firstElementChild!.className).toContain('jb:[--_font:var(--_t-font-sans)]')
    const { container } = render(<CodeEditor aria-label="HTML" language="html" defaultValue="<b class='x'>太字</b>" />)
    const root = container.firstElementChild!
    expect(root.className).toContain('jb:[--_font:var(--jimble-code-editor-font-family,var(--_t-font-mono))]')
    expect(root).toHaveAttribute('data-language', 'html')
    await waitFor(() => {
      const spans = [...container.querySelectorAll('.cm-line span')]
      expect(spans.some((s) => s.textContent === 'b')).toBe(true)
    })
  })
  it('switches the language of an existing editor', async () => {
    const { container, rerender } = render(<CodeEditor aria-label="JSON" value="<b>x</b>" language="html" />)
    await waitFor(() => expect(content(container)).toHaveAttribute('data-language', 'html'))
    rerender(<CodeEditor aria-label="JSON" value='{"a": 1}' language="json" />)
    await waitFor(() => expect(content(container)).toHaveAttribute('data-language', 'json'))
    const spans = [...container.querySelectorAll('.cm-line span')]
    expect(spans.some((s) => s.textContent === '"a"')).toBe(true)
  })
})

describe('CodeEditor variables', () => {
  it('renders {{name}} as chips with labels, unknown variables marked, keeping the raw value', () => {
    const value = '{{customer_name}} 様 {{ order.id }} {{unknown_var}}'
    const { container } = render(
      <form data-testid="form">
        <CodeEditor name="body" aria-label="本文" defaultValue={value} variables={VARIABLES} />
      </form>,
    )
    expect(chips(container).map((c) => c.textContent)).toEqual(['顧客名', '注文番号', 'unknown_var'])
    expect(chips(container)[2]).toHaveAttribute('data-part', 'variable unknown')
    expect(chips(container)[2]).toHaveAttribute('title', '未定義の変数: unknown_var')
    expect(Object.fromEntries(new FormData(screen.getByTestId('form') as HTMLFormElement))).toEqual({ body: value })
  })

  it('adds classNames to parts including chips', () => {
    const { container } = render(
      <CodeEditor
        aria-label="本文"
        defaultValue="{{customer_name}} {{x}}"
        variables={VARIABLES}
        classNames={{ base: 'b', editor: 'e', variable: 'v', unknown: 'u' }}
      />,
    )
    expect(container.querySelector('[data-part="base"]')).toHaveClass('b')
    expect(container.querySelector('[data-part="editor"]')).toHaveClass('e')
    const [known, unknown] = chips(container)
    expect(known).toHaveClass('v')
    expect(known).not.toHaveClass('u')
    expect(unknown).toHaveClass('v', 'u')
  })

  it('treats a chip as a single character (one deletion removes it)', async () => {
    const ref = createRef<CodeEditorHandle>()
    render(<CodeEditor ref={ref} aria-label="本文" defaultValue="A{{customer_name}}" variables={VARIABLES} />)
    const view = ref.current!.view!
    act(() => view.dispatch({ selection: { anchor: view.state.doc.length } }))
    const { deleteCharBackward } = await import('@codemirror/commands')
    await act(async () => {
      deleteCharBackward(view)
    })
    expect(view.state.doc.toString()).toBe('A')
  })

  it('suggests variables after typing the opener and filters them', async () => {
    const ref = createRef<CodeEditorHandle>()
    const { container } = render(<CodeEditor ref={ref} aria-label="本文" variables={VARIABLES} />)
    const view = ref.current!.view!
    act(() => view.focus())
    await typeInto(view, '{{')
    await waitFor(() => expect(options(container)).toEqual(['顧客名', '注文番号', 'shop_url']))
    await typeInto(view, 'order')
    await waitFor(() => expect(options(container)).toEqual(['注文番号']))
    expect(container.querySelector('.cm-tooltip-autocomplete [role="listbox"]')).toHaveAttribute(
      'aria-label',
      '変数の候補',
    )
  })

  it('supports custom delimiters', async () => {
    const ref = createRef<CodeEditorHandle>()
    const { container } = render(
      <CodeEditor
        ref={ref}
        aria-label="本文"
        defaultValue="合計 ${order.id}"
        variables={VARIABLES}
        variablePrefix="${"
        variableSuffix="}"
      />,
    )
    expect(chips(container).map((c) => c.textContent)).toEqual(['注文番号'])
    await act(async () => ref.current!.insertVariable('shop_url'))
    expect(ref.current!.view!.state.doc.toString()).toContain('${shop_url}')
  })

  it('ignores variables and warns when the delimiters are equal or empty', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { container } = render(
      <CodeEditor
        aria-label="本文"
        defaultValue="%%customer_name%% 様"
        variables={VARIABLES}
        variablePrefix="%%"
        variableSuffix="%%"
      />,
    )
    expect(chips(container)).toHaveLength(0)
    expect(warn).toHaveBeenCalled()
    warn.mockRestore()
  })
})

describe('CodeEditor in Field', () => {
  it('uses the Field label and hint as the textbox name and description', () => {
    render(
      <Field label="メール本文" hint="変数は {{ で補完できます">
        <CodeEditor />
      </Field>,
    )
    const textbox = screen.getByRole('textbox', { name: 'メール本文' })
    expect(textbox).toHaveAccessibleDescription('変数は {{ で補完できます')
  })

  it('combines the Field label with its own aria-label', () => {
    render(
      <Field label="テンプレート">
        <CodeEditor aria-label="件名" />
      </Field>,
    )
    expect(screen.getByRole('textbox', { name: 'テンプレート 件名' })).toBeInTheDocument()
  })

  it('focuses the editor when the label is clicked', async () => {
    render(
      <Field label="本文">
        <CodeEditor />
      </Field>,
    )
    await userEvent.click(screen.getByText('本文'))
    expect(screen.getByRole('textbox', { name: '本文' })).toHaveFocus()
  })

  it('reports valueMissing after touch and clears it after input', async () => {
    const ref = createRef<CodeEditorHandle>()
    render(
      <div>
        <Field label="本文" required>
          <CodeEditor ref={ref} name="body" />
        </Field>
        <input aria-label="次" />
      </div>,
    )
    const textbox = screen.getByRole('textbox', { name: '本文' })
    expect(textbox).toHaveAttribute('aria-required', 'true')
    expect(screen.queryByText('この項目は必須です')).toBeNull()
    act(() => ref.current!.focus())
    await userEvent.click(screen.getByRole('textbox', { name: '次' }))
    await waitFor(() => expect(screen.getByText('この項目は必須です')).toBeInTheDocument())
    expect(textbox).toHaveAttribute('aria-invalid', 'true')
    expect(textbox.closest('[data-jimble="code-editor"]')).toHaveAttribute('data-invalid')
    await typeInto(ref.current!.view!, 'x')
    await waitFor(() => expect(screen.queryByText('この項目は必須です')).toBeNull())
    expect(textbox).not.toHaveAttribute('aria-invalid')
  })

  it('shows the error when the form submission is attempted', () => {
    const { container } = render(
      <form data-testid="form">
        <Field label="本文">
          <CodeEditor name="body" required />
        </Field>
      </form>,
    )
    const formValue = container.querySelector('textarea')!
    expect(formValue.validity.valueMissing).toBe(true)
    act(() => {
      ;(screen.getByTestId('form') as HTMLFormElement).checkValidity()
    })
    expect(screen.getByText('この項目は必須です')).toBeInTheDocument()
  })

  it('does not validate required when disabled or readOnly', () => {
    const { container } = render(
      <div>
        <CodeEditor aria-label="A" required disabled />
        <CodeEditor aria-label="B" required readOnly />
      </div>,
    )
    for (const textarea of container.querySelectorAll('textarea')) expect(textarea.validity.valid).toBe(true)
  })

  it('uses the Field error as invalid state', () => {
    render(
      <Field label="本文" error="サーバーのエラー">
        <CodeEditor />
      </Field>,
    )
    expect(screen.getByRole('textbox', { name: '本文' })).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('textbox', { name: '本文' })).toHaveAccessibleDescription('サーバーのエラー')
  })

  it('stops native input events from bubbling to React parents', () => {
    const onInput = vi.fn()
    const { container } = render(
      <div onInput={onInput}>
        <CodeEditor aria-label="本文" />
      </div>,
    )
    fireEvent.input(content(container))
    expect(onInput).not.toHaveBeenCalled()
  })

  it('has no axe violations (with chips, line numbers and open suggestions)', async () => {
    const ref = createRef<CodeEditorHandle>()
    const { container } = render(
      <Field label="本文" hint="{{ で補完">
        <CodeEditor ref={ref} lineNumbers defaultValue={'{{customer_name}} 様\n'} variables={VARIABLES} />
      </Field>,
    )
    expect(await axe(container)).toHaveNoViolations()
    const view = ref.current!.view!
    act(() => {
      view.focus()
      view.dispatch({ selection: { anchor: view.state.doc.length } })
    })
    await typeInto(view, '{{')
    await waitFor(() => expect(options(container).length).toBeGreaterThan(0))
    expect(await axe(container)).toHaveNoViolations()
  })
})
