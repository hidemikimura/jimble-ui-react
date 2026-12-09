import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef, useState } from 'react'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { setLocale } from '../../i18n'
import { Field } from '../field'
import { FileInput, formatBytes, matchesAccept, type FileInputActions, type FileInputProps } from '.'
import { createFileList, filesTransfer, installDataTransfer } from './test-data-transfer'

let uninstall: () => void
beforeAll(() => {
  uninstall = installDataTransfer()
})
afterAll(() => uninstall())

const file = (name: string, size = 10, type = 'text/plain') => new File([new Uint8Array(size)], name, { type })
const tick = (ms = 0) => act(() => new Promise((r) => setTimeout(r, ms)))
const nativeInput = (c: HTMLElement) => c.querySelector<HTMLInputElement>('input[type="file"]')!
const zone = (c: HTMLElement) => c.querySelector<HTMLElement>('[data-part="dropzone"]')!
const items = (c: HTMLElement) => [...c.querySelectorAll<HTMLElement>('[data-part="item"]')]
const names = (c: HTMLElement) => items(c).map((i) => i.querySelector('[data-part="name"]')!.textContent)
const browse = (c: HTMLElement) => c.querySelector<HTMLButtonElement>('[data-part="browse"]')!
const formValues = (c: HTMLElement, key = 'docs') =>
  new FormData(c.querySelector('form')!).getAll(key).map((v) => (typeof v === 'string' ? v : v.name))

/** ボタンから選んだのと同じ（input.files を差し替えて change） */
function pick(c: HTMLElement, ...files: File[]) {
  const input = nativeInput(c)
  input.files = createFileList(files)
  fireEvent.change(input)
}
function drop(c: HTMLElement, ...files: File[]) {
  fireEvent.dragEnter(zone(c), { dataTransfer: filesTransfer(files) })
  fireEvent.drop(zone(c), { dataTransfer: filesTransfer(files) })
}

function renderInForm(props: Partial<FileInputProps> = {}) {
  return render(
    <form>
      <FileInput name="docs" aria-label="添付ファイル" {...props} />
    </form>,
  )
}

describe('FileInput utilities', () => {
  it('formats bytes', () => {
    expect(formatBytes(500)).toBe('500 B')
    expect(formatBytes(1536)).toBe('1.5 KB')
    expect(formatBytes(5 * 1024 * 1024)).toBe('5 MB')
  })
  it('matches accept by extension, MIME and wildcard; empty accepts all', () => {
    expect(matchesAccept(file('a.PDF'), '.pdf')).toBe(true)
    expect(matchesAccept(file('a.png', 1, 'image/png'), 'image/*')).toBe(true)
    expect(matchesAccept(file('a.txt', 1, 'text/plain'), 'image/*, .pdf')).toBe(false)
    expect(matchesAccept(file('a.pdf', 1, 'application/pdf'), 'application/pdf')).toBe(true)
    expect(matchesAccept(file('x'), undefined)).toBe(true)
  })
})

describe('FileInput: add and remove', () => {
  it('lists picked files, submits them as File via the native input and calls onFilesChange', () => {
    const onFilesChange = vi.fn()
    const { container } = renderInForm({ multiple: true, onFilesChange })
    pick(container, file('a.txt', 2048), file('b.txt'))
    expect(names(container)).toEqual(['a.txt', 'b.txt'])
    expect(items(container)[0]).toHaveTextContent('2 KB')
    expect(formValues(container)).toEqual(['a.txt', 'b.txt'])
    expect(onFilesChange).toHaveBeenCalledTimes(1)
    expect(onFilesChange.mock.calls[0]![0].map((f: File) => f.name)).toEqual(['a.txt', 'b.txt'])
  })

  it('adds files by drop, highlights while dragging and ignores non-file drags', () => {
    const { container } = renderInForm({ multiple: true })
    fireEvent.dragEnter(zone(container), { dataTransfer: filesTransfer([file('a.txt')]) })
    expect(container.querySelector('[data-jimble="file-input"]')).toHaveAttribute('data-dragging')
    expect(zone(container)).toHaveTextContent('ファイルをドロップしてください')
    fireEvent.dragLeave(zone(container))
    expect(container.querySelector('[data-jimble="file-input"]')).not.toHaveAttribute('data-dragging')
    drop(container, file('a.txt'))
    expect(names(container)).toEqual(['a.txt'])
    fireEvent.drop(zone(container), { dataTransfer: { types: ['text/plain'], items: [], files: [] } })
    expect(names(container)).toEqual(['a.txt'])
  })

  it('keeps only one file without multiple, replacing on a new pick', () => {
    const { container } = renderInForm()
    pick(container, file('a.txt'))
    pick(container, file('b.txt'))
    expect(names(container)).toEqual(['b.txt'])
    expect(formValues(container)).toEqual(['b.txt'])
  })

  it('removes with the remove button, focuses the browse button and clears on reset', async () => {
    const user = userEvent.setup()
    const { container } = renderInForm({ multiple: true })
    pick(container, file('a.txt'), file('b.txt'))
    const rm = screen.getByRole('button', { name: 'a.txt を削除' })
    await user.click(rm)
    expect(names(container)).toEqual(['b.txt'])
    expect(document.activeElement).toBe(browse(container))
    expect(formValues(container)).toEqual(['b.txt'])
    container.querySelector('form')!.reset()
    await tick(5)
    expect(names(container)).toEqual([])
    expect(formValues(container)).toEqual([])
  })

  it('does not submit without name and cannot add when disabled', () => {
    const { container } = render(
      <form>
        <FileInput aria-label="x" disabled />
      </form>,
    )
    pick(container, file('a.txt'))
    expect(names(container)).toEqual([])
    expect(browse(container)).toBeDisabled()
    expect(nativeInput(container)).not.toHaveAttribute('name')
  })

  it('opens the native picker from the browse button', async () => {
    const user = userEvent.setup()
    const { container } = renderInForm()
    const click = vi.spyOn(nativeInput(container), 'click')
    await user.click(browse(container))
    expect(click).toHaveBeenCalled()
  })

  it('supports controlled files', async () => {
    const user = userEvent.setup()
    const a = file('a.txt')
    function Controlled() {
      const [files, setFiles] = useState<File[]>([a])
      return (
        <>
          <FileInput aria-label="添付" multiple files={files} onFilesChange={setFiles} />
          <output>{files.map((f) => f.name).join(',')}</output>
          <button type="button" onClick={() => setFiles([])}>
            empty
          </button>
        </>
      )
    }
    const { container } = render(<Controlled />)
    expect(names(container)).toEqual(['a.txt'])
    pick(container, file('b.txt'))
    expect(container.querySelector('output')).toHaveTextContent('a.txt,b.txt')
    await user.click(screen.getByRole('button', { name: 'empty' }))
    expect(names(container)).toEqual([])
  })

  it('reverts to the controlled files when the parent ignores changes', () => {
    const a = file('a.txt')
    const { container } = render(<FileInput aria-label="添付" multiple files={[a]} />)
    pick(container, file('b.txt'))
    expect(names(container)).toEqual(['a.txt'])
  })

  it('exposes addFiles / removeFile / clear / files via actionsRef', () => {
    const actions = createRef<FileInputActions>()
    const { container } = renderInForm({ multiple: true, actionsRef: actions })
    const a = file('a.txt')
    act(() => actions.current!.addFiles([a, file('b.txt')]))
    expect(actions.current!.files.map((f) => f.name)).toEqual(['a.txt', 'b.txt'])
    act(() => actions.current!.removeFile(a))
    expect(names(container)).toEqual(['b.txt'])
    act(() => actions.current!.clear())
    expect(names(container)).toEqual([])
  })
})

describe('FileInput: restrictions', () => {
  it('rejects unmatched files with reasons, calls onReject and clears them on the next action', () => {
    const onReject = vi.fn()
    const onFilesChange = vi.fn()
    const { container } = renderInForm({
      multiple: true,
      accept: '.txt',
      maxSize: 100,
      maxFiles: 2,
      onReject,
      onFilesChange,
    })
    pick(container, file('a.txt'), file('b.png', 10, 'image/png'), file('c.txt', 500), file('d.txt'), file('e.txt'))
    expect(onReject.mock.calls.map((c) => c[0].reason)).toEqual(['type', 'size', 'count'])
    const rejected = items(container).filter((i) => i.dataset.status === 'rejected')
    expect(rejected).toHaveLength(3)
    expect(rejected[0]).toHaveTextContent('対応していないファイル形式です')
    expect(rejected[1]).toHaveTextContent('サイズが 100 B を超えています')
    expect(rejected[2]).toHaveTextContent('上限（2 ファイル）を超えています')
    expect(formValues(container)).toEqual(['a.txt', 'd.txt'])
    expect(screen.getByRole('status')).toHaveTextContent('b.png: 対応していないファイル形式です')
    act(() => screen.getByRole('button', { name: 'a.txt を削除' }).click())
    expect(items(container).filter((i) => i.dataset.status === 'rejected')).toHaveLength(3)
    pick(container, file('f.txt'))
    expect(items(container).filter((i) => i.dataset.status === 'rejected')).toHaveLength(0)
  })

  it('shows the restriction hint and describes the browse button with it', () => {
    const { container } = renderInForm({ multiple: true, accept: '.pdf,image/*', maxSize: 5 * 1024 * 1024, maxFiles: 3 })
    const hint = container.querySelector('[data-part="hint"]')!
    expect(hint).toHaveTextContent('対応形式: .pdf、image/* / 1 ファイル 5 MB まで / 最大 3 ファイル')
    expect(browse(container).getAttribute('aria-describedby')).toContain(hint.id)
  })
})

describe('FileInput: folder drop', () => {
  interface FakeEntry {
    isFile: boolean
    isDirectory: boolean
    name: string
    fullPath: string
  }
  const fileEntry = (path: string, size = 10, type = 'text/plain') => {
    const name = path.split('/').at(-1)!
    return {
      isFile: true,
      isDirectory: false,
      name,
      fullPath: `/${path}`,
      file: (ok: (f: File) => void) => ok(file(name, size, type)),
    }
  }
  const dirEntry = (path: string, children: FakeEntry[], fail = false): FakeEntry => ({
    isFile: false,
    isDirectory: true,
    name: path.split('/').at(-1)!,
    fullPath: `/${path}`,
    createReader: () => {
      let done = false
      return {
        readEntries: (ok: (e: FakeEntry[]) => void, ng: (e: unknown) => void) => {
          if (fail) return ng(new Error('読めない'))
          ok(done ? [] : children)
          done = true
        },
      }
    },
  } as FakeEntry)
  /** フォルダー（entry）とファイルを混ぜてドロップする */
  const dropEntries = async (c: HTMLElement, ...things: (FakeEntry | File)[]) => {
    const list = things.map((t) =>
      t instanceof File
        ? { kind: 'file', webkitGetAsEntry: () => null, getAsFile: () => t }
        : { kind: 'file', webkitGetAsEntry: () => t, getAsFile: () => file('folder', 0, '') },
    )
    const dataTransfer = { types: ['Files'], items: list, files: [] }
    fireEvent.dragEnter(zone(c), { dataTransfer })
    fireEvent.drop(zone(c), { dataTransfer })
    await tick(5)
  }

  it('adds the files of a folder with relative paths when multiple', async () => {
    const onFilesChange = vi.fn()
    const { container } = renderInForm({ multiple: true, onFilesChange })
    await dropEntries(
      container,
      dirEntry('docs', [fileEntry('docs/b.txt'), dirEntry('docs/sub', [fileEntry('docs/sub/c.txt')]), fileEntry('docs/a.txt')]),
      file('memo.txt'),
    )
    expect(names(container)).toEqual(['docs/a.txt', 'docs/b.txt', 'docs/sub/c.txt', 'memo.txt'])
    expect(onFilesChange.mock.calls[0]![0].map((f: File) => f.name)).toEqual(['a.txt', 'b.txt', 'c.txt', 'memo.txt'])
    // 送信するファイル名は、相対パス（ネイティブのフォルダー選択と同じ）
    expect(formValues(container)).toEqual(['docs/a.txt', 'docs/b.txt', 'docs/sub/c.txt', 'memo.txt'])
    expect(onFilesChange).toHaveBeenCalledTimes(1)
  })

  it('applies accept and maxFiles to files in a folder', async () => {
    const onReject = vi.fn()
    const { container } = renderInForm({ multiple: true, accept: '.txt', maxFiles: 2, onReject })
    await dropEntries(
      container,
      dirEntry('p', [fileEntry('p/a.txt'), fileEntry('p/b.png', 10, 'image/png'), fileEntry('p/c.txt'), fileEntry('p/d.txt')]),
    )
    expect(formValues(container)).toEqual(['p/a.txt', 'p/c.txt'])
    expect(onReject.mock.calls.map((c) => c[0].reason)).toEqual(['type', 'count'])
    expect(names(container)).toContain('p/b.png')
  })

  it('rejects folders without multiple and keeps the selected file', async () => {
    const onReject = vi.fn()
    const { container } = renderInForm({ onReject })
    pick(container, file('keep.txt'))
    await dropEntries(container, dirEntry('docs', [fileEntry('docs/a.txt')]))
    expect(formValues(container)).toEqual(['keep.txt'])
    expect(onReject).toHaveBeenCalledTimes(1)
    expect(onReject.mock.calls[0]![0].reason).toBe('folder')
    const rejected = items(container).find((i) => i.dataset.status === 'rejected')!
    expect(rejected).toHaveTextContent('docs')
    expect(rejected).toHaveTextContent('フォルダーは追加できません')
  })

  it('lists a folder that cannot be read with a reason', async () => {
    const { container } = renderInForm({ multiple: true })
    await dropEntries(container, dirEntry('broken', [], true), file('ok.txt'))
    expect(formValues(container)).toEqual(['ok.txt'])
    const rejected = items(container).find((i) => i.dataset.status === 'rejected')!
    expect(rejected).toHaveTextContent('フォルダーを読み込めませんでした')
  })

  it('passes the relative path to upload', async () => {
    const paths: (string | undefined)[] = []
    const { container } = renderInForm({
      multiple: true,
      upload: async (_f, { path }) => {
        paths.push(path)
        return 'id'
      },
    })
    await dropEntries(container, dirEntry('docs', [fileEntry('docs/a.txt')]), file('memo.txt'))
    expect(paths).toEqual(['docs/a.txt', undefined])
  })
})

describe('FileInput: upload', () => {
  it('uploads automatically, shows progress and submits the returned value', async () => {
    let progress!: (n: number) => void
    let done!: (v: string) => void
    const upload = vi.fn(
      (_f: File, ctx: { onProgress: (n: number) => void }) =>
        new Promise<string>((res) => {
          progress = ctx.onProgress
          done = res
        }),
    )
    const onUploadComplete = vi.fn()
    const onUploadStart = vi.fn()
    const { container } = renderInForm({ multiple: true, upload, onUploadStart, onUploadComplete })
    pick(container, file('a.txt'))
    expect(upload).toHaveBeenCalledTimes(1)
    expect(onUploadStart).toHaveBeenCalledTimes(1)
    expect(items(container)[0]!.dataset.status).toBe('uploading')
    expect(formValues(container)).toEqual([])
    expect(nativeInput(container).validationMessage).toBe('アップロードが完了していません')
    act(() => progress(0.4))
    expect(container.querySelector<HTMLProgressElement>('progress')!.value).toBe(40)
    expect(items(container)[0]).toHaveTextContent('40%')
    await act(async () => done('file-123'))
    expect(items(container)[0]!.dataset.status).toBe('done')
    expect(formValues(container)).toEqual(['file-123'])
    expect(nativeInput(container).validity.valid).toBe(true)
    expect(onUploadComplete).toHaveBeenCalledWith(expect.any(File), 'file-123')
  })

  it('allows retrying after a failure', async () => {
    const user = userEvent.setup()
    let calls = 0
    const upload = async () => {
      calls++
      if (calls === 1) throw new Error('500')
      return { value: 'ok-1' }
    }
    const onUploadError = vi.fn()
    const { container } = renderInForm({ upload, onUploadError })
    pick(container, file('a.txt'))
    await tick(5)
    expect(items(container)[0]!.dataset.status).toBe('error')
    expect(items(container)[0]).toHaveTextContent('アップロードに失敗しました')
    expect(onUploadError).toHaveBeenCalledTimes(1)
    expect(nativeInput(container).validity.valid).toBe(false)
    await user.click(screen.getByRole('button', { name: 'a.txt を再試行' }))
    await tick(5)
    expect(formValues(container)).toEqual(['ok-1'])
    expect(nativeInput(container).validity.valid).toBe(true)
  })

  it('aborts on remove during upload and ignores the late result', async () => {
    const user = userEvent.setup()
    let signal!: AbortSignal
    let done!: (v: string) => void
    const { container } = renderInForm({
      upload: (_f, ctx) => {
        signal = ctx.signal
        return new Promise<string>((res) => (done = res))
      },
    })
    pick(container, file('a.txt'))
    await user.click(screen.getByRole('button', { name: 'a.txt のアップロードを中止' }))
    expect(signal.aborted).toBe(true)
    await act(async () => done('late'))
    expect(names(container)).toEqual([])
    expect(formValues(container)).toEqual([])
  })
})

describe('FileInput: validation and accessibility', () => {
  it('is valueMissing when required and empty, valid after picking', () => {
    const { container } = renderInForm({ required: true })
    expect(nativeInput(container).validity.valid).toBe(false)
    expect(container.querySelector('form')!.checkValidity()).toBe(false)
    pick(container, file('a.txt'))
    expect(nativeInput(container).validity.valid).toBe(true)
  })

  it('shows the required message in a Field after submit is attempted', () => {
    const { container } = render(
      <form>
        <Field label="添付ファイル" required>
          <FileInput name="docs" />
        </Field>
      </form>,
    )
    act(() => {
      container.querySelector('form')!.requestSubmit()
    })
    expect(container).toHaveTextContent('この項目は必須です')
    expect(browse(container)).toHaveAttribute('aria-invalid', 'true')
    expect(container.querySelector('[data-part="dropzone"]')!.className).toContain('jb:border-invalid')
  })

  it('shows the upload pending message in a Field after blur', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <Field label="資料">
        <FileInput name="docs" upload={() => new Promise(() => {})} />
      </Field>,
    )
    pick(container, file('a.txt'))
    await user.click(browse(container))
    await user.tab()
    await user.tab()
    expect(container).toHaveTextContent('アップロードが完了していません')
  })

  it('names the group and browse button from the Field label with no axe violations, also with a list', async () => {
    const { container } = render(
      <Field label="添付ファイル" hint="契約書など">
        <FileInput name="docs" multiple accept=".pdf" maxSize={1000} preview upload={() => new Promise(() => {})} />
      </Field>,
    )
    expect(screen.getByRole('group', { name: '添付ファイル' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '添付ファイル ファイルを選択' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
    pick(container, file('a.pdf', 10, 'application/pdf'), file('b.txt'), file('c.pdf', 5000, 'application/pdf'))
    expect(await axe(container)).toHaveNoViolations()
  })

  it('follows the locale', async () => {
    const { container } = renderInForm()
    act(() => setLocale({ $locale: 'en', 'file.browse': 'Choose files' } as Parameters<typeof setLocale>[0]))
    expect(container).toHaveTextContent('Choose files')
    act(() => setLocale({ $locale: 'ja' } as Parameters<typeof setLocale>[0]))
  })

  it('shows image thumbnails with preview and revokes them on remove', () => {
    const create = vi.fn(() => 'blob:x')
    const revoke = vi.fn()
    Object.assign(URL, { createObjectURL: create, revokeObjectURL: revoke })
    const actions = createRef<FileInputActions>()
    const { container } = renderInForm({ preview: true, multiple: true, actionsRef: actions })
    pick(container, file('p.png', 10, 'image/png'), file('t.txt'))
    expect(container.querySelectorAll('[data-part="preview"]')).toHaveLength(1)
    act(() => actions.current!.removeFile(actions.current!.files[0]!))
    expect(revoke).toHaveBeenCalledWith('blob:x')
  })

  it('forwards ref and className to the root and applies classNames', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = renderInForm({
      ref,
      className: 'extra',
      multiple: true,
      classNames: { dropzone: 'dz', browse: 'br', item: 'it', remove: 'rm' },
    })
    pick(container, file('a.txt'))
    const root = container.querySelector('[data-jimble="file-input"]')!
    expect(ref.current).toBe(root)
    expect(root).toHaveClass('jimble', 'extra')
    expect(root).toHaveAttribute('data-has-files')
    expect(zone(container)).toHaveClass('dz')
    expect(browse(container)).toHaveClass('br')
    expect(items(container)[0]).toHaveClass('it')
    expect(container.querySelector('[data-part="remove"]')).toHaveClass('rm')
  })
})
