import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef, useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { setLocale } from '../../i18n'
import en from '../../locales/en'
import { Tag, TagGroup } from './Tag'
import { textOf } from './text-of'

afterEach(() => {
  act(() => setLocale({ $locale: 'ja' }))
})

interface Item {
  value: string
  label: string
  removable?: boolean
}

const FILTERS: Item[] = [
  { value: 'open', label: '受付中', removable: true },
  { value: 'tokyo', label: '東京', removable: true },
  { value: 'vip', label: 'VIP', removable: true },
]

/** 親が一覧を持ち、onRemove で外す（典型的な使い方） */
function Filters({ initial = FILTERS, keep = false }: { initial?: Item[]; keep?: boolean }) {
  const [items, setItems] = useState(initial)
  return (
    <TagGroup label="絞り込みの条件">
      {items.map((item) => (
        <Tag
          key={item.value}
          value={item.value}
          removable={item.removable}
          onRemove={(v) => {
            if (!keep) setItems((prev) => prev.filter((i) => i.value !== v))
          }}
        >
          {item.label}
        </Tag>
      ))}
    </TagGroup>
  )
}

const removeButton = (name: string) => screen.getByRole('button', { name: `${name} を外す` })

describe('textOf', () => {
  it('collects text from nested nodes and collapses whitespace', () => {
    expect(textOf(' 東京 ')).toBe('東京')
    expect(textOf(['地域: ', <b key="b">東京</b>, 3])).toBe('地域: 東京3')
    expect(textOf(<span>{'  a \n b '}</span>)).toBe('a b')
    expect(textOf(null)).toBe('')
    expect(textOf(false)).toBe('')
  })
})

describe('Tag', () => {
  it('renders the label in a span root with jimble markers', () => {
    render(<Tag>東京</Tag>)
    const root = screen.getByText('東京').parentElement!
    expect(root).toHaveAttribute('data-jimble', 'tag')
    expect(root).toHaveAttribute('data-part', 'base')
    expect(root).toHaveClass('jimble')
  })

  it('shows a remove button named "<label> を外す" only when removable', () => {
    const { rerender } = render(<Tag>東京</Tag>)
    expect(screen.queryByRole('button')).toBeNull()
    rerender(<Tag removable> 東京 </Tag>)
    const button = removeButton('東京')
    expect(button).toHaveAttribute('type', 'button')
  })

  it('calls onRemove with value, or the label text when value is missing', async () => {
    const user = userEvent.setup()
    const onRemove = vi.fn()
    const { rerender } = render(
      <Tag removable value="tokyo" onRemove={onRemove}>
        東京
      </Tag>,
    )
    await user.click(removeButton('東京'))
    expect(onRemove).toHaveBeenLastCalledWith('tokyo')
    rerender(
      <Tag removable onRemove={onRemove}>
        大阪
      </Tag>,
    )
    await user.click(removeButton('大阪'))
    expect(onRemove).toHaveBeenLastCalledWith('大阪')
  })

  it('stays when the parent keeps it in the list', async () => {
    const user = userEvent.setup()
    render(<Filters keep />)
    await user.click(removeButton('東京'))
    expect(screen.getByText('東京')).toBeInTheDocument()
  })

  it('moves focus to the next, then previous remove button, finally to the group', async () => {
    const user = userEvent.setup()
    render(<Filters />)
    removeButton('東京').focus()
    await user.click(removeButton('東京'))
    expect(screen.queryByText('東京')).toBeNull()
    expect(removeButton('VIP')).toHaveFocus()

    await user.click(removeButton('VIP'))
    expect(removeButton('受付中')).toHaveFocus()

    await user.click(removeButton('受付中'))
    expect(screen.getByRole('group', { name: '絞り込みの条件' })).toHaveFocus()
  })

  it('removes with Delete and Backspace while the remove button has focus', async () => {
    const user = userEvent.setup()
    render(<Filters />)
    removeButton('受付中').focus()
    await user.keyboard('{Delete}')
    expect(screen.queryByText('受付中')).toBeNull()
    expect(removeButton('東京')).toHaveFocus()
    await user.keyboard('{Backspace}')
    expect(screen.queryByText('東京')).toBeNull()
    expect(removeButton('VIP')).toHaveFocus()
  })

  it('skips tags that are not removable when moving focus', async () => {
    const user = userEvent.setup()
    render(
      <Filters
        initial={[
          { value: 'a', label: 'A', removable: true },
          { value: 'fixed', label: '固定' },
          { value: 'c', label: 'C', removable: true },
        ]}
      />,
    )
    await user.click(removeButton('A'))
    expect(removeButton('C')).toHaveFocus()
  })

  it('maps size to height and padding classes', () => {
    const { container } = render(
      <>
        <Tag removable>md</Tag>
        <Tag removable size="sm">
          sm
        </Tag>
        <Tag>plain</Tag>
      </>,
    )
    const [md, sm, plain] = [...container.querySelectorAll('[data-jimble="tag"]')]
    expect(md!.className).toContain('jb:h-6')
    expect(md!.className).toContain('jb:pe-0.5')
    expect(sm!.className).toContain('jb:h-5')
    expect(sm!.querySelector('[data-part="remove-button"]')!.className).toContain('jb:size-4')
    expect(plain!.className).toContain('jb:pe-2')
  })

  it('reads public CSS variables for colors and radius', () => {
    render(<Tag>a</Tag>)
    const cls = screen.getByText('a').parentElement!.className
    for (const v of ['--jimble-tag-bg', '--jimble-tag-text', '--jimble-tag-border', '--jimble-tag-radius']) {
      expect(cls).toContain(v)
    }
  })

  it('follows the locale for the remove button name', () => {
    render(<Tag removable>Tokyo</Tag>)
    act(() => setLocale(en))
    expect(screen.getByRole('button', { name: 'Remove Tokyo' })).toBeInTheDocument()
  })

  it('applies classNames to parts and className to the root, and forwards ref', () => {
    const ref = createRef<HTMLSpanElement>()
    const { container } = render(
      <Tag
        ref={ref}
        removable
        title="t"
        className="root"
        classNames={{ base: 'b', label: 'l', 'remove-button': 'r' }}
      >
        a
      </Tag>,
    )
    const root = container.querySelector('[data-jimble="tag"]')!
    expect(ref.current).toBe(root)
    expect(root).toHaveClass('root', 'b')
    expect(root).toHaveAttribute('title', 't')
    expect(root.querySelector('[data-part="label"]')).toHaveClass('l')
    expect(root.querySelector('[data-part="remove-button"]')).toHaveClass('r')
  })
})

describe('TagGroup', () => {
  it('names the group with label and wraps its tags', () => {
    render(
      <TagGroup label="付けたラベル" className="g">
        <Tag>請求書</Tag>
      </TagGroup>,
    )
    const group = screen.getByRole('group', { name: '付けたラベル' })
    expect(group).toHaveAttribute('data-jimble', 'tag-group')
    expect(group).toHaveAttribute('tabindex', '-1')
    expect(group.className).toContain('jb:flex-wrap')
    expect(group.className).toContain('--jimble-tag-group-gap')
    expect(group).toHaveClass('jimble', 'g')
  })

  it('has no role without a label', () => {
    const { container } = render(<TagGroup> </TagGroup>)
    expect(container.firstElementChild).not.toHaveAttribute('role')
  })

  it('forwards ref to the root div', () => {
    const ref = createRef<HTMLDivElement>()
    render(<TagGroup ref={ref} />)
    expect(ref.current).toBeInstanceOf(HTMLDivElement)
  })

  it('has no axe violations', async () => {
    const { container } = render(<Filters />)
    expect(await axe(container)).toHaveNoViolations()
  })
})
