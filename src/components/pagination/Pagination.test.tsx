import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef, useState, type MouseEvent } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { setLocale } from '../../i18n'
import en from '../../locales/en'
import { pageRange } from './page-range'
import { Pagination } from './Pagination'

afterEach(() => {
  act(() => setLocale({ $locale: 'ja' }))
})

const items = (container: HTMLElement) => [...container.querySelectorAll<HTMLElement>('[data-part~="item"]')]
const labels = (container: HTMLElement) => items(container).map((i) => i.getAttribute('aria-label'))
const currentText = (container: HTMLElement) =>
  items(container)
    .filter((i) => i.getAttribute('aria-current') === 'page')
    .map((i) => i.textContent!.trim())

describe('pageRange', () => {
  it('returns every page when there are few', () => {
    expect(pageRange(1, 1, 1)).toEqual([1])
    expect(pageRange(3, 5, 1)).toEqual([1, 2, 3, 4, 5])
    expect(pageRange(4, 7, 1)).toEqual([1, 2, 3, 4, 5, 6, 7])
  })

  it('keeps first, last and the neighbours of the current page, eliding the rest', () => {
    expect(pageRange(1, 10, 1)).toEqual([1, 2, 3, 4, 5, 'ellipsis', 10])
    expect(pageRange(3, 10, 1)).toEqual([1, 2, 3, 4, 5, 'ellipsis', 10])
    expect(pageRange(5, 10, 1)).toEqual([1, 'ellipsis', 4, 5, 6, 'ellipsis', 10])
    expect(pageRange(8, 10, 1)).toEqual([1, 'ellipsis', 6, 7, 8, 9, 10])
    expect(pageRange(10, 10, 1)).toEqual([1, 'ellipsis', 6, 7, 8, 9, 10])
  })

  it('adds more neighbours with a larger sibling count and keeps the item count constant', () => {
    expect(pageRange(10, 20, 2)).toEqual([1, 'ellipsis', 8, 9, 10, 11, 12, 'ellipsis', 20])
    for (let p = 1; p <= 20; p++) expect(pageRange(p, 20, 1)).toHaveLength(7)
    for (let p = 1; p <= 20; p++) expect(pageRange(p, 20, 2)).toHaveLength(9)
  })

  it('handles zero siblings', () => {
    expect(pageRange(5, 10, 0)).toEqual([1, 'ellipsis', 5, 'ellipsis', 10])
    expect(pageRange(1, 10, 0)).toEqual([1, 2, 3, 'ellipsis', 10])
  })
})

describe('Pagination (buttons)', () => {
  it('renders a nav landmark with labelled items, aria-current and a disabled previous on page 1', () => {
    const { container } = render(<Pagination defaultPage={1} totalPages={5} />)
    const nav = screen.getByRole('navigation', { name: 'ページネーション' })
    expect(nav).toHaveAttribute('data-jimble', 'pagination')
    expect(nav.className).toContain('jimble')
    expect(labels(container)).toEqual([
      '前のページ',
      '1 ページ目',
      '2 ページ目',
      '3 ページ目',
      '4 ページ目',
      '5 ページ目',
      '次のページ',
    ])
    expect(currentText(container)).toEqual(['1'])
    expect(screen.getByRole('button', { name: '前のページ' })).toBeDisabled()
    expect(screen.getByRole('button', { name: '次のページ' })).toBeEnabled()
  })

  it('disables next on the last page', () => {
    render(<Pagination defaultPage={5} totalPages={5} />)
    expect(screen.getByRole('button', { name: '次のページ' })).toBeDisabled()
    expect(screen.getByRole('button', { name: '前のページ' })).toBeEnabled()
  })

  it('moves on click and calls onPageChange (uncontrolled)', async () => {
    const onPageChange = vi.fn()
    const { container } = render(<Pagination defaultPage={2} totalPages={5} onPageChange={onPageChange} />)
    await userEvent.click(screen.getByRole('button', { name: '次のページ' }))
    expect(onPageChange).toHaveBeenLastCalledWith(3, expect.anything())
    expect(currentText(container)).toEqual(['3'])
    await userEvent.click(screen.getByRole('button', { name: '5 ページ目' }))
    expect(currentText(container)).toEqual(['5'])
  })

  it('does not move in controlled mode until the parent updates page', async () => {
    const onPageChange = vi.fn()
    const { container, rerender } = render(<Pagination page={2} totalPages={5} onPageChange={onPageChange} />)
    await userEvent.click(screen.getByRole('button', { name: '5 ページ目' }))
    expect(onPageChange).toHaveBeenCalledWith(5, expect.anything())
    expect(currentText(container)).toEqual(['2'])
    rerender(<Pagination page={5} totalPages={5} onPageChange={onPageChange} />)
    expect(currentText(container)).toEqual(['5'])
  })

  it('works with state in the parent', async () => {
    function Host() {
      const [page, setPage] = useState(1)
      return <Pagination page={page} totalPages={3} onPageChange={setPage} />
    }
    const { container } = render(<Host />)
    await userEvent.click(screen.getByRole('button', { name: '3 ページ目' }))
    expect(currentText(container)).toEqual(['3'])
  })

  it('does nothing when the current page is pressed and clamps an out-of-range page', async () => {
    const onPageChange = vi.fn()
    const { container, rerender } = render(<Pagination page={2} totalPages={5} onPageChange={onPageChange} />)
    await userEvent.click(screen.getByRole('button', { name: '2 ページ目' }))
    expect(onPageChange).not.toHaveBeenCalled()
    rerender(<Pagination page={99} totalPages={5} />)
    expect(currentText(container)).toEqual(['5'])
  })

  it('derives the page count from total and pageSize and shows a localized summary', () => {
    const { container } = render(<Pagination page={3} total={45} pageSize={20} />)
    const numbers = items(container).filter((i) => /^\d+$/.test(i.textContent!.trim()))
    expect(numbers).toHaveLength(3)
    const summary = container.querySelector('[data-part="summary"]')!
    expect(summary).toHaveTextContent('45 件中 41〜45 件')
    act(() => setLocale(en))
    expect(summary).toHaveTextContent('41–45 of 45')
    expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeInTheDocument()
  })

  it('shows ellipses as decorative items', () => {
    const { container } = render(<Pagination page={5} totalPages={20} />)
    const ellipses = container.querySelectorAll('[data-part="ellipsis"]')
    expect(ellipses).toHaveLength(2)
    for (const e of ellipses) expect(e).toHaveAttribute('aria-hidden', 'true')
  })

  it('can be operated with the keyboard (Enter / Space)', async () => {
    const { container } = render(<Pagination defaultPage={1} totalPages={3} />)
    screen.getByRole('button', { name: '次のページ' }).focus()
    await userEvent.keyboard('{Enter}')
    expect(currentText(container)).toEqual(['2'])
    await userEvent.keyboard(' ')
    expect(currentText(container)).toEqual(['3'])
  })

  it('overrides the nav name with label', () => {
    render(<Pagination totalPages={3} label="ページネーション（小）" />)
    expect(screen.getByRole('navigation', { name: 'ページネーション（小）' })).toBeInTheDocument()
  })
})

describe('Pagination (links)', () => {
  it('renders links from hrefTemplate; disabled ends have no href', () => {
    const { container } = render(<Pagination page={1} totalPages={3} hrefTemplate="?page={page}" />)
    const links = items(container)
    expect(links.every((l) => l.tagName === 'A')).toBe(true)
    expect(links.map((l) => l.getAttribute('href'))).toEqual([null, '?page=1', '?page=2', '?page=3', '?page=2'])
    expect(links[0]).toHaveAttribute('aria-disabled', 'true')
    expect(links[1]).toHaveAttribute('aria-current', 'page')
  })

  it('prefers getHref over hrefTemplate', () => {
    render(<Pagination page={1} totalPages={3} hrefTemplate="?p={page}" getHref={(p) => `/orders/${p}`} />)
    expect(screen.getByRole('link', { name: '2 ページ目' })).toHaveAttribute('href', '/orders/2')
  })

  it('calls onPageChange without preventing navigation; the handler may prevent it', async () => {
    const seen: boolean[] = []
    const onPageChange = vi.fn((_: number, e: MouseEvent<HTMLElement>) => {
      seen.push(e.defaultPrevented)
      e.preventDefault()
    })
    render(<Pagination defaultPage={1} totalPages={3} hrefTemplate="#page-{page}" onPageChange={onPageChange} />)
    await userEvent.click(screen.getByRole('link', { name: '2 ページ目' }))
    expect(onPageChange).toHaveBeenCalledWith(2, expect.anything())
    expect(seen).toEqual([false])
  })

  it('does not call onPageChange from a disabled link', async () => {
    const onPageChange = vi.fn()
    render(<Pagination page={1} totalPages={3} hrefTemplate="?page={page}" onPageChange={onPageChange} />)
    await userEvent.click(screen.getByRole('link', { name: '前のページ' }))
    expect(onPageChange).not.toHaveBeenCalled()
  })
})

describe('Pagination (parts)', () => {
  it('applies classNames to parts and forwards ref', () => {
    const ref = createRef<HTMLElement>()
    const { container } = render(
      <Pagination
        ref={ref}
        page={2}
        total={100}
        className="root"
        classNames={{ list: 'my-list', item: 'my-item', current: 'my-current', summary: 'my-summary' }}
      />,
    )
    expect(ref.current?.tagName).toBe('NAV')
    expect(ref.current).toHaveClass('root')
    expect(screen.getByRole('list')).toHaveClass('my-list')
    expect(container.querySelector('[data-part="summary"]')).toHaveClass('my-summary')
    for (const i of items(container)) expect(i).toHaveClass('my-item')
    const cur = within(screen.getByRole('list')).getByRole('button', { name: '2 ページ目' })
    expect(cur).toHaveClass('my-current')
    expect(cur).toHaveAttribute('data-current')
  })
})

describe('Pagination (axe)', () => {
  it.each([
    { defaultPage: 1, totalPages: 3 },
    { defaultPage: 5, totalPages: 20, total: 400 },
    { defaultPage: 2, totalPages: 4, hrefTemplate: '?p={page}' },
    { defaultPage: 1, totalPages: 4, hrefTemplate: '?p={page}' },
    { defaultPage: 3, totalPages: 9, size: 'sm' as const },
  ])('has no axe violations with %o', async (props) => {
    const { container } = render(<Pagination {...props} />)
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('Pagination: preventDefault', () => {
  it('does not move when onPageChange calls preventDefault (uncontrolled)', async () => {
    render(<Pagination total={50} pageSize={10} defaultPage={1} onPageChange={(_, e) => e.preventDefault()} />)
    await userEvent.click(screen.getByRole('button', { name: /^2/ }))
    expect(screen.getByRole('button', { name: /^1/ })).toHaveAttribute('aria-current', 'page')
  })
})
