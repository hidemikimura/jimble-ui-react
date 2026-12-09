import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef, useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { Table, type TableProps } from './Table'
import type { TableColumn, TableSort } from './types'

interface User {
  id: string
  name: string
  role: string
  amount: number
}

const users: User[] = [
  { id: 'u1', name: '山田 太郎', role: '管理者', amount: 12800 },
  { id: 'u2', name: '佐藤 花子', role: '編集者', amount: 3400 },
  { id: 'u3', name: '鈴木 一郎', role: '閲覧者', amount: 58000 },
  { id: 'u4', name: '高橋 美咲', role: '編集者', amount: 1000 },
]

const columns: TableColumn<User>[] = [
  { key: 'name', label: '氏名', header: true, sortable: true },
  { key: 'role', label: '権限' },
  { key: 'amount', label: '金額', align: 'end', sortable: true, render: (u) => `¥${u.amount.toLocaleString('ja-JP')}` },
]

function renderTable(props: Partial<TableProps<User>> = {}) {
  return render(<Table label="ユーザー" columns={columns} rows={users} {...props} />)
}

const bodyRows = () => within(screen.getAllByRole('rowgroup')[1]!).queryAllByRole('row')
const rowCheckboxes = () => bodyRows().map((r) => within(r).getByRole('checkbox'))
const selectAll = () => screen.getByRole('checkbox', { name: 'すべての行を選択' })

describe('Table: structure', () => {
  it('renders a native table named by its caption with headers, row headers and cells', () => {
    renderTable()
    const table = screen.getByRole('table', { name: 'ユーザー' })
    expect(within(table).getAllByRole('columnheader').map((c) => c.textContent)).toEqual(['氏名', '権限', '金額'])
    expect(within(table).getAllByRole('rowheader').map((c) => c.textContent)).toEqual(users.map((u) => u.name))
    expect(bodyRows()).toHaveLength(4)
    expect(within(bodyRows()[0]!).getAllByRole('cell').map((c) => c.textContent)).toEqual(['管理者', '¥12,800'])
  })

  it('aligns end columns and bolds row headers', () => {
    renderTable()
    const amount = within(bodyRows()[0]!).getAllByRole('cell')[1]!
    expect(amount.className).toContain('jb:text-end')
    expect(within(bodyRows()[0]!).getByRole('rowheader').className).toContain('jb:font-semibold')
  })

  it('applies widths to columns via colgroup', () => {
    const { container } = renderTable({ columns: [{ ...columns[0]!, width: '12rem' }, columns[1]!] })
    const cols = container.querySelectorAll('col')
    expect(cols).toHaveLength(2)
    expect(cols[0]!.style.width).toBe('12rem')
  })

  it('stripes odd-index rows and sticks the header when requested', () => {
    renderTable({ striped: true, stickyHeader: true })
    expect(bodyRows()[0]!.className).not.toContain('jb:bg-surface-muted')
    expect(bodyRows()[1]!.className).toContain('jb:bg-surface-muted')
    for (const th of screen.getAllByRole('columnheader')) expect(th.className).toContain('jb:sticky')
  })

  it('does not stick the header by default', () => {
    renderTable()
    expect(screen.getAllByRole('columnheader')[0]!.className).not.toContain('jb:sticky')
  })

  it('uses rowKey functions and falls back to the index', () => {
    const rows = [{ name: 'a' }, { name: 'b' }]
    const onSelectionChange = vi.fn()
    render(
      <Table
        label="x"
        columns={[{ key: 'name', label: '名前' }]}
        rows={rows}
        selectable
        onSelectionChange={onSelectionChange}
      />,
    )
    fireEvent.click(rowCheckboxes()[1]!)
    expect(onSelectionChange).toHaveBeenCalledWith(['1'], [rows[1]])
  })

  it('forwards ref, className and classNames, and passes rest props to the root', () => {
    const ref = createRef<HTMLDivElement>()
    renderTable({ ref, className: 'my-table', classNames: { row: 'my-row', table: 'my-t' }, id: 'tbl' })
    expect(ref.current).toHaveAttribute('data-jimble', 'table')
    expect(ref.current).toHaveAttribute('id', 'tbl')
    expect(ref.current).toHaveClass('jimble', 'my-table')
    expect(screen.getByRole('table')).toHaveClass('my-t')
    expect(bodyRows()[0]).toHaveClass('my-row')
  })

  it('routes aria-label to the table element', () => {
    render(<Table aria-label="注文" columns={columns} rows={users} />)
    expect(screen.getByRole('table', { name: '注文' })).toBeInTheDocument()
  })
})

describe('Table: scrolling', () => {
  afterEach(() => vi.restoreAllMocks())

  it('makes the scroll region focusable only when it overflows', () => {
    const { container, unmount } = renderTable()
    const scroller = container.querySelector('[data-part="scroller"]')!
    expect(scroller).not.toHaveAttribute('tabindex')
    unmount()
    vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(500)
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(200)
    renderTable()
    const region = screen.getByRole('region', { name: 'ユーザー' })
    expect(region).toHaveAttribute('tabindex', '0')
    expect(region).toHaveAttribute('data-part', 'scroller')
  })
})

describe('Table: sorting', () => {
  it('renders sort buttons only for sortable columns with aria-sort', () => {
    renderTable()
    const [name, role, amount] = screen.getAllByRole('columnheader')
    expect(within(name!).getByRole('button', { name: '氏名' })).toBeInTheDocument()
    expect(within(role!).queryByRole('button')).toBeNull()
    expect(name).toHaveAttribute('aria-sort', 'none')
    expect(role).not.toHaveAttribute('aria-sort')
    expect(amount).toHaveAttribute('aria-sort', 'none')
  })

  it('toggles ascending then descending (uncontrolled) and resets other columns', async () => {
    const onSortChange = vi.fn()
    renderTable({ onSortChange })
    const [name, , amount] = screen.getAllByRole('columnheader')
    await userEvent.click(within(name!).getByRole('button'))
    expect(name).toHaveAttribute('aria-sort', 'ascending')
    await userEvent.click(within(name!).getByRole('button'))
    expect(name).toHaveAttribute('aria-sort', 'descending')
    await userEvent.click(within(amount!).getByRole('button'))
    expect(amount).toHaveAttribute('aria-sort', 'ascending')
    expect(name).toHaveAttribute('aria-sort', 'none')
    expect(onSortChange.mock.calls).toEqual([
      [{ key: 'name', direction: 'ascending' }],
      [{ key: 'name', direction: 'descending' }],
      [{ key: 'amount', direction: 'ascending' }],
    ])
  })

  it('sorts with the keyboard (Enter / Space)', async () => {
    renderTable()
    const name = screen.getAllByRole('columnheader')[0]!
    within(name).getByRole('button').focus()
    await userEvent.keyboard('{Enter}')
    expect(name).toHaveAttribute('aria-sort', 'ascending')
    await userEvent.keyboard('{ }')
    expect(name).toHaveAttribute('aria-sort', 'descending')
  })

  it('follows the controlled sort and lets the app reorder rows', async () => {
    function Sorted() {
      const [sort, setSort] = useState<TableSort | null>({ key: 'amount', direction: 'descending' })
      const sorted = [...users].sort((a, b) => {
        if (!sort) return 0
        const sign = sort.direction === 'ascending' ? 1 : -1
        const k = sort.key as keyof User
        return a[k] > b[k] ? sign : a[k] < b[k] ? -sign : 0
      })
      return <Table label="x" columns={columns} rows={sorted} sort={sort} onSortChange={setSort} />
    }
    render(<Sorted />)
    const amount = screen.getAllByRole('columnheader')[2]!
    expect(amount).toHaveAttribute('aria-sort', 'descending')
    expect(bodyRows()[0]).toHaveTextContent('鈴木')
    await userEvent.click(within(amount).getByRole('button'))
    expect(amount).toHaveAttribute('aria-sort', 'ascending')
    expect(bodyRows()[0]).toHaveTextContent('高橋')
  })

  it('does not change the indicator when the controlled sort is not updated', async () => {
    renderTable({ sort: null })
    const name = screen.getAllByRole('columnheader')[0]!
    await userEvent.click(within(name).getByRole('button'))
    expect(name).toHaveAttribute('aria-sort', 'none')
  })
})

describe('Table: selection', () => {
  it('shows no checkbox column unless selectable', () => {
    renderTable()
    expect(screen.queryAllByRole('checkbox')).toHaveLength(0)
  })

  it('labels the select-all and row checkboxes', () => {
    renderTable({ selectable: true })
    expect(selectAll()).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: '山田 太郎 を選択' })).toBeInTheDocument()
    expect(screen.getAllByRole('columnheader')).toHaveLength(4)
  })

  it('uses rowLabel for checkbox names', () => {
    renderTable({ selectable: true, rowLabel: (u) => u.id })
    expect(screen.getByRole('checkbox', { name: 'u1 を選択' })).toBeInTheDocument()
  })

  it('selects rows (uncontrolled) and reports keys and rows', async () => {
    const onSelectionChange = vi.fn()
    renderTable({ selectable: true, onSelectionChange })
    await userEvent.click(rowCheckboxes()[1]!)
    expect(onSelectionChange).toHaveBeenLastCalledWith(['u2'], [users[1]])
    expect(bodyRows()[1]).toHaveAttribute('data-selected')
    expect(bodyRows()[1]).not.toHaveAttribute('aria-selected')
    expect(bodyRows()[1]!.className).toContain('jb:bg-surface-accent')
    expect(rowCheckboxes()[1]).toBeChecked()
  })

  it('select-all: indeterminate when some, selects all, then clears', async () => {
    const onSelectionChange = vi.fn()
    renderTable({ selectable: true, onSelectionChange })
    await userEvent.click(rowCheckboxes()[0]!)
    expect((selectAll() as HTMLInputElement).indeterminate).toBe(true)
    await userEvent.click(selectAll())
    expect(onSelectionChange).toHaveBeenLastCalledWith(['u1', 'u2', 'u3', 'u4'], users)
    expect(selectAll()).toBeChecked()
    expect((selectAll() as HTMLInputElement).indeterminate).toBe(false)
    await userEvent.click(selectAll())
    expect(onSelectionChange).toHaveBeenLastCalledWith([], [])
    expect(rowCheckboxes().every((c) => !(c as HTMLInputElement).checked)).toBe(true)
  })

  it('shift-click selects the range from the previously clicked row', async () => {
    const onSelectionChange = vi.fn()
    const user = userEvent.setup()
    renderTable({ selectable: true, onSelectionChange })
    await user.click(rowCheckboxes()[0]!)
    await user.keyboard('{Shift>}')
    await user.click(rowCheckboxes()[2]!)
    await user.keyboard('{/Shift}')
    expect(onSelectionChange).toHaveBeenLastCalledWith(['u1', 'u2', 'u3'], users.slice(0, 3))
  })

  it('follows controlled selectedKeys without emitting', async () => {
    const onSelectionChange = vi.fn()
    function Controlled() {
      const [keys, setKeys] = useState<string[]>(['u3'])
      return (
        <>
          <button onClick={() => setKeys(['u1', 'u2', 'u3', 'u4'])}>全部</button>
          <Table
            label="x"
            columns={columns}
            rows={users}
            selectable
            selectedKeys={keys}
            onSelectionChange={(k, r) => {
              onSelectionChange(k, r)
              setKeys(k)
            }}
          />
        </>
      )
    }
    render(<Controlled />)
    expect(rowCheckboxes()[2]).toBeChecked()
    expect((selectAll() as HTMLInputElement).indeterminate).toBe(true)
    await userEvent.click(screen.getByRole('button', { name: '全部' }))
    expect(selectAll()).toBeChecked()
    expect(onSelectionChange).not.toHaveBeenCalled()
    await userEvent.click(rowCheckboxes()[0]!)
    expect(onSelectionChange).toHaveBeenLastCalledWith(['u2', 'u3', 'u4'], users.slice(1))
    expect(rowCheckboxes()[0]).not.toBeChecked()
  })

  it('updates the select-all state when rows change', () => {
    const { rerender } = renderTable({ selectable: true, defaultSelectedKeys: ['u1'] })
    expect((selectAll() as HTMLInputElement).indeterminate).toBe(true)
    rerender(<Table label="ユーザー" columns={columns} rows={users.slice(0, 1)} selectable defaultSelectedKeys={['u1']} />)
    expect(selectAll()).toBeChecked()
  })
})

describe('Table: empty and loading', () => {
  it('shows the default empty message spanning all columns only when there are no rows', () => {
    renderTable({ rows: [], selectable: true })
    const cell = screen.getByText('データがありません')
    expect(cell).toHaveAttribute('colspan', '4')
    expect(screen.getAllByRole('columnheader')).toHaveLength(4)
    expect(screen.getByRole('table').closest('[data-jimble]')).toHaveAttribute('data-empty')
  })

  it('does not show empty with rows, while loading, or with noEmpty', () => {
    const { rerender } = renderTable()
    expect(screen.queryByText('データがありません')).toBeNull()
    rerender(<Table label="x" columns={columns} rows={[]} loading />)
    expect(screen.queryByText('データがありません')).toBeNull()
    rerender(<Table label="x" columns={columns} rows={[]} noEmpty />)
    expect(screen.queryByText('データがありません')).toBeNull()
  })

  it('renders custom empty content', () => {
    renderTable({ rows: [], empty: <button>絞り込みを解除</button> })
    expect(screen.getByRole('button', { name: '絞り込みを解除' })).toBeInTheDocument()
  })

  it('marks loading with aria-busy, dims the table and announces loading', () => {
    renderTable({ loading: true })
    const table = screen.getByRole('table')
    expect(table).toHaveAttribute('aria-busy', 'true')
    expect(table.className).toContain('jb:opacity-')
    expect(screen.getByText('読み込み中')).toHaveClass('jb:sr-only')
    expect(table.closest('[data-jimble]')).toHaveAttribute('data-loading')
  })
})

describe('Table: virtual', () => {
  const many = Array.from({ length: 10000 }, (_, i) => ({
    id: `#${10001 + i}`,
    name: `顧客 ${i}`,
    role: 'r',
    amount: i,
  }))
  afterEach(() => vi.restoreAllMocks())

  function mockViewport(height: number) {
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(height)
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(40)
  }

  it('renders only visible rows plus overscan and spacers for the rest', () => {
    mockViewport(400)
    const { container } = renderTable({ rows: many, virtual: true })
    expect(bodyRows().filter((r) => r.dataset.part === 'row')).toHaveLength(15)
    const end = container.querySelector<HTMLElement>('[data-part="spacer-end"]')!
    expect(end).toHaveAttribute('aria-hidden', 'true')
    expect(end.style.height).toBe(`${(10000 - 15) * 40}px`)
    expect(container.querySelector('[data-part="spacer-start"]')).toBeNull()
  })

  it('renders the rows at the scrolled position', () => {
    mockViewport(400)
    const { container } = renderTable({ rows: many, virtual: true })
    const scroller = container.querySelector<HTMLElement>('[data-part="scroller"]')!
    const raf = vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      cb(0)
      return 1
    })
    scroller.scrollTop = 4000
    act(() => {
      fireEvent.scroll(scroller)
    })
    expect(raf).toHaveBeenCalled()
    const rendered = bodyRows().filter((r) => r.dataset.part === 'row')
    expect(rendered[0]).toHaveTextContent('顧客 94')
    expect(rendered).toHaveLength(20)
    expect(container.querySelector<HTMLElement>('[data-part="spacer-start"]')!.style.height).toBe(`${94 * 40}px`)
  })

  it('exposes aria-rowcount and aria-rowindex (header row is 1)', () => {
    mockViewport(400)
    renderTable({ rows: many, virtual: true })
    expect(screen.getByRole('table')).toHaveAttribute('aria-rowcount', '10001')
    expect(screen.getAllByRole('row')[0]).toHaveAttribute('aria-rowindex', '1')
    expect(bodyRows().find((r) => r.dataset.part === 'row')).toHaveAttribute('aria-rowindex', '2')
  })

  it('fixes row height, uses fixed layout, sticky header and nowrap cells', () => {
    mockViewport(400)
    renderTable({ rows: many, virtual: true, rowHeight: 32 })
    const row = bodyRows().find((r) => r.dataset.part === 'row')!
    expect(row.style.height).toBe('32px')
    expect(screen.getByRole('table').className).toContain('jb:table-fixed')
    expect(screen.getAllByRole('columnheader')[0]!.className).toContain('jb:sticky')
    expect(within(row).getAllByRole('cell')[0]!.className).toContain('jb:whitespace-nowrap')
  })

  it('keeps selection by key and select-all covers unrendered rows', async () => {
    mockViewport(400)
    const onSelectionChange = vi.fn()
    renderTable({ rows: many, virtual: true, selectable: true, onSelectionChange })
    await userEvent.click(selectAll())
    const [keys, rows] = onSelectionChange.mock.lastCall!
    expect(keys).toHaveLength(10000)
    expect(rows).toHaveLength(10000)
  })

  it('shows empty when there are no rows', () => {
    mockViewport(400)
    renderTable({ rows: [], virtual: true })
    expect(screen.getByText('データがありません')).toBeInTheDocument()
  })
})

describe('Table: accessibility', () => {
  it('has no axe violations (plain, sorted, selectable, empty, loading)', async () => {
    const { container } = render(
      <div>
        <Table label="通常" columns={columns} rows={users} striped stickyHeader />
        <Table label="選択" columns={columns} rows={users} selectable defaultSelectedKeys={['u1']} defaultSort={{ key: 'name', direction: 'ascending' }} />
        <Table label="空" columns={columns} rows={[]} />
        <Table label="読み込み中" columns={columns} rows={users} loading />
      </div>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
