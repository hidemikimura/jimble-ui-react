import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef, useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { moveCard, type KanbanBoard } from './board'
import { Kanban, type KanbanCardMoveEvent, type KanbanProps } from './Kanban'
import { KanbanCard } from './KanbanCard'
import { KanbanColumn } from './KanbanColumn'

const INITIAL: KanbanBoard = { todo: ['a', 'b', 'c'], doing: ['d'], done: [] }
const HEADINGS: Record<string, string> = { todo: '未着手', doing: '進行中', done: '完了' }

interface BoardProps extends Partial<KanbanProps> {
  lockedCard?: string
  reject?: boolean
  onBoard?: (board: KanbanBoard) => void
}

function Board({ lockedCard, reject = false, onBoard, onCardMove, ...rest }: BoardProps) {
  const [board, setBoard] = useState(INITIAL)
  const handleMove = (move: KanbanCardMoveEvent) => {
    onCardMove?.(move)
    if (reject) return move.preventDefault()
    const next = moveCard(board, move)
    setBoard(next)
    onBoard?.(next)
  }
  return (
    <Kanban label="タスク" {...rest} onCardMove={handleMove}>
      {Object.entries(board).map(([column, cards]) => (
        <KanbanColumn key={column} value={column} heading={HEADINGS[column]}>
          {cards.map((card) => (
            <KanbanCard key={card} value={card} locked={card === lockedCard}>
              {card.toUpperCase()}
            </KanbanCard>
          ))}
        </KanbanColumn>
      ))}
    </Kanban>
  )
}

const cardEl = (value: string) => document.querySelector<HTMLElement>(`[data-jimble="kanban-card"][data-value="${value}"]`)!
const columnEl = (value: string) =>
  document.querySelector<HTMLElement>(`[data-jimble="kanban-column"][data-value="${value}"]`)!
const part = (el: Element, name: string) => el.querySelector<HTMLElement>(`[data-part="${name}"]`)
const order = () =>
  Object.fromEntries(
    [...document.querySelectorAll('[data-jimble="kanban-column"]')].map((c) => [
      c.getAttribute('data-value'),
      [...c.querySelectorAll('[data-jimble="kanban-card"]')].map((k) => k.getAttribute('data-value')),
    ]),
  )
const status = () => screen.getByRole('status').textContent

afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('Kanban structure', () => {
  it('renders columns as named groups with lists, counts and an empty state', () => {
    render(<Board />)
    expect(screen.getByRole('group', { name: 'タスク' })).toHaveAttribute('data-jimble', 'kanban')
    expect(screen.getByRole('group', { name: '未着手（3 件）' })).toBe(columnEl('todo'))
    expect(screen.getAllByRole('list')).toHaveLength(3)
    expect(screen.getAllByRole('listitem')).toHaveLength(4)
    expect(part(columnEl('todo'), 'count')).toHaveTextContent('3')
    expect(part(columnEl('done'), 'empty')).toHaveTextContent('カードがありません')
  })

  it('keeps a single tab stop (roving tabindex) that follows focus', () => {
    render(<Board />)
    const tabIndexes = () => ['a', 'b', 'c', 'd'].map((v) => cardEl(v).tabIndex)
    expect(tabIndexes()).toEqual([0, -1, -1, -1])
    act(() => cardEl('b').focus())
    expect(tabIndexes()).toEqual([-1, 0, -1, -1])
  })

  it('applies className, classNames and ref to the root', () => {
    const ref = createRef<HTMLDivElement>()
    render(<Board ref={ref} className="extra" classNames={{ board: 'board-x' }} />)
    expect(ref.current).toHaveClass('jimble', 'extra')
    expect(part(ref.current!, 'board')).toHaveClass('board-x')
  })

  it('accepts a custom empty state and actions on a column', () => {
    render(
      <Kanban label="k">
        <KanbanColumn value="x" heading="X" empty="なし" actions={<button type="button">追加</button>} />
      </Kanban>,
    )
    expect(part(columnEl('x'), 'empty')).toHaveTextContent('なし')
    expect(screen.getByRole('button', { name: '追加' })).toBeInTheDocument()
  })
})

describe('Kanban keyboard', () => {
  it('moves a card to the next column with Alt+ArrowRight, keeps focus and announces', async () => {
    const user = userEvent.setup()
    const onCardMove = vi.fn()
    render(<Board onCardMove={onCardMove} />)
    act(() => cardEl('b').focus())
    await user.keyboard('{Alt>}{ArrowRight}{/Alt}')
    expect(order()).toEqual({ todo: ['a', 'c'], doing: ['d', 'b'], done: [] })
    expect(onCardMove).toHaveBeenCalledWith(expect.objectContaining({ value: 'b', from: 'todo', to: 'doing', index: 1 }))
    expect(document.activeElement).toBe(cardEl('b'))
    expect(status()).toBe('「B」を「進行中」の 2 件中 2 番目に移動しました')
    await user.keyboard('{Alt>}{ArrowLeft}{/Alt}')
    expect(order().todo).toEqual(['a', 'b', 'c'])
    expect(document.activeElement).toBe(cardEl('b'))
  })

  it('reorders within a column with Alt+ArrowUp/Down and stops at the ends', async () => {
    const user = userEvent.setup()
    const onCardMove = vi.fn()
    render(<Board onCardMove={onCardMove} />)
    act(() => cardEl('b').focus())
    await user.keyboard('{Alt>}{ArrowDown}{/Alt}')
    expect(order().todo).toEqual(['a', 'c', 'b'])
    await user.keyboard('{Alt>}{ArrowDown}{/Alt}')
    expect(order().todo).toEqual(['a', 'c', 'b'])
    await user.keyboard('{Alt>}{ArrowUp}{/Alt}{Alt>}{ArrowUp}{/Alt}{Alt>}{ArrowUp}{/Alt}')
    expect(order().todo).toEqual(['b', 'a', 'c'])
    expect(onCardMove).toHaveBeenCalledTimes(3)
  })

  it('does not move and announces a rejection when onCardMove calls preventDefault', async () => {
    const user = userEvent.setup()
    render(<Board reject />)
    act(() => cardEl('a').focus())
    await user.keyboard('{Alt>}{ArrowRight}{/Alt}')
    expect(order().todo).toEqual(['a', 'b', 'c'])
    expect(status()).toBe('「A」は移動できませんでした')
  })

  it('moves focus with arrow keys (columns without cards are skipped)', async () => {
    const user = userEvent.setup()
    render(<Board />)
    act(() => cardEl('a').focus())
    await user.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(cardEl('b'))
    await user.keyboard('{ArrowRight}')
    expect(document.activeElement).toBe(cardEl('d'))
    await user.keyboard('{ArrowRight}')
    expect(document.activeElement).toBe(cardEl('d'))
    await user.keyboard('{ArrowLeft}')
    expect(document.activeElement).toBe(cardEl('a'))
  })

  it('ignores Alt+Arrow while composing with an IME', () => {
    render(<Board />)
    act(() => cardEl('a').focus())
    fireEvent.keyDown(cardEl('a'), { key: 'ArrowRight', altKey: true, isComposing: true })
    fireEvent.keyDown(cardEl('a'), { key: 'ArrowRight', altKey: true, keyCode: 229 })
    expect(order().todo).toEqual(['a', 'b', 'c'])
  })

  it('picks up a card with Space, drops it on a target, and cancels with Escape', async () => {
    const user = userEvent.setup()
    const onCardMove = vi.fn()
    render(<Board onCardMove={onCardMove} />)
    act(() => cardEl('a').focus())
    await user.keyboard(' ')
    expect(cardEl('a')).toHaveAttribute('data-moving')
    expect(status()).toBe('「A」の移動先を選んでください。Esc で取り消します')
    await user.keyboard(' ')
    expect(cardEl('a')).not.toHaveAttribute('data-moving')
    expect(status()).toBe('移動を取り消しました')

    await user.keyboard('{Enter}')
    expect(cardEl('a')).toHaveAttribute('data-moving')
    await user.click(part(columnEl('done'), 'target')!)
    expect(order()).toEqual({ todo: ['b', 'c'], doing: ['d'], done: ['a'] })
    expect(onCardMove).toHaveBeenCalledWith(expect.objectContaining({ value: 'a', from: 'todo', to: 'done', index: 0 }))

    act(() => cardEl('b').focus())
    await user.keyboard('{Enter}')
    await user.keyboard('{Escape}')
    expect(cardEl('b')).not.toHaveAttribute('data-moving')
    expect(status()).toBe('移動を取り消しました')
  })
})

describe('Kanban move button (single pointer)', () => {
  it('shows targets except on itself and the card right after it, and moves before a card', async () => {
    const user = userEvent.setup()
    render(<Board />)
    await user.click(part(cardEl('a'), 'move')!)
    expect(part(cardEl('a'), 'move')).toHaveAttribute('aria-pressed', 'true')
    expect(part(cardEl('a'), 'target')).toBeNull()
    expect(part(cardEl('b'), 'target')).toBeNull()
    expect(part(cardEl('c'), 'target')).not.toBeNull()
    expect(part(cardEl('d'), 'target')).not.toBeNull()
    await user.click(part(cardEl('d'), 'target')!)
    expect(order()).toEqual({ todo: ['b', 'c'], doing: ['a', 'd'], done: [] })
    expect(cardEl('a')).not.toHaveAttribute('data-moving')
    expect(status()).toBe('「A」を「進行中」の 2 件中 1 番目に移動しました')
  })

  it('cancels the selection when the move button is pressed again', async () => {
    const user = userEvent.setup()
    render(<Board />)
    await user.click(part(cardEl('c'), 'move')!)
    await user.click(part(cardEl('c'), 'move')!)
    expect(cardEl('c')).not.toHaveAttribute('data-moving')
    expect(document.querySelector('[data-part="target"]')).toBeNull()
  })
})

describe('Kanban readonly and locked', () => {
  it('hides move buttons and blocks keyboard moves when readonly', async () => {
    const user = userEvent.setup()
    const onCardMove = vi.fn()
    render(<Board readonly onCardMove={onCardMove} />)
    expect(part(cardEl('a'), 'move')).toBeNull()
    act(() => cardEl('a').focus())
    await user.keyboard('{Alt>}{ArrowRight}{/Alt}')
    await user.keyboard(' ')
    expect(order().todo).toEqual(['a', 'b', 'c'])
    expect(cardEl('a')).not.toHaveAttribute('data-moving')
    expect(onCardMove).not.toHaveBeenCalled()
  })

  it('does not move a locked card and exposes "移動できません"', async () => {
    const user = userEvent.setup()
    render(<Board lockedCard="c" />)
    expect(part(cardEl('c'), 'move')).toBeNull()
    expect(part(cardEl('c'), 'lock')).toHaveTextContent('移動できません')
    act(() => cardEl('c').focus())
    await user.keyboard('{Alt>}{ArrowRight}{/Alt}')
    expect(order().todo).toEqual(['a', 'b', 'c'])
  })
})

describe('Kanban pointer drag', () => {
  // jsdom には配置が無いので、列は横に 120px ごと、カードは列の中で縦に 60px ごとに並んでいることにする
  function mockLayout() {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      const column = this.closest('[data-jimble="kanban-column"]')
      const columns = [...document.querySelectorAll('[data-jimble="kanban-column"]')]
      const x = column ? columns.indexOf(column) * 120 : 0
      const rect = (left: number, top: number, width: number, height: number) =>
        ({ left, top, width, height, right: left + width, bottom: top + height, x: left, y: top }) as DOMRect
      if (this.matches('[data-jimble="kanban-card"]') && column) {
        const cards = [...column.querySelectorAll('[data-jimble="kanban-card"]')]
        return rect(x, 50 + cards.indexOf(this) * 60, 100, 50)
      }
      if (this.matches('[data-jimble="kanban-column"]')) return rect(x, 0, 100, 400)
      return rect(0, 0, 1000, 400)
    })
  }
  const center = (el: Element, fy = 0.5) => {
    const r = el.getBoundingClientRect()
    return { clientX: r.left + r.width / 2, clientY: r.top + r.height * fy }
  }
  const down = (el: Element, at: { clientX: number; clientY: number }, pointerType = 'mouse') =>
    fireEvent.pointerDown(el, { pointerId: 1, button: 0, isPrimary: true, pointerType, ...at })
  const send = (type: 'pointermove' | 'pointerup' | 'pointercancel', at: { clientX: number; clientY: number }) =>
    act(() => {
      window.dispatchEvent(new PointerEvent(type, { pointerId: 1, bubbles: true, ...at }))
    })

  it('drops into another column at the pointer position, showing an indicator meanwhile', () => {
    mockLayout()
    const onBoard = vi.fn()
    render(<Board onBoard={onBoard} />)
    down(cardEl('a'), center(cardEl('a')))
    const over = center(cardEl('d'), 0.8) // d の下半分 = d の後ろ
    send('pointermove', over)
    expect(cardEl('a')).toHaveAttribute('data-dragging')
    expect(columnEl('doing')).toHaveAttribute('data-over')
    expect(part(columnEl('doing'), 'drop-indicator')).not.toBeNull()
    send('pointerup', over)
    expect(order()).toEqual({ todo: ['b', 'c'], doing: ['d', 'a'], done: [] })
    expect(cardEl('a')).not.toHaveAttribute('data-dragging')
    expect(cardEl('a').style.translate).toBe('')
    expect(onBoard).toHaveBeenCalledTimes(1)
  })

  it('inserts before a card when dropped on its upper half', () => {
    mockLayout()
    render(<Board />)
    down(cardEl('c'), center(cardEl('c')))
    const over = center(cardEl('a'), 0.2)
    send('pointermove', over)
    expect(part(cardEl('a'), 'drop-indicator')).not.toBeNull()
    send('pointerup', over)
    expect(order().todo).toEqual(['c', 'a', 'b'])
  })

  it('cancels the drag with Escape', () => {
    mockLayout()
    const onCardMove = vi.fn()
    render(<Board onCardMove={onCardMove} />)
    down(cardEl('a'), center(cardEl('a')))
    send('pointermove', center(cardEl('d')))
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })
    send('pointerup', center(cardEl('d')))
    expect(order()).toEqual(INITIAL)
    expect(onCardMove).not.toHaveBeenCalled()
    expect(status()).toBe('移動を取り消しました')
  })

  it('does not start for a small movement or from a button inside the card', () => {
    mockLayout()
    render(
      <Kanban label="k">
        <KanbanColumn value="todo">
          <KanbanCard value="a">
            A <button type="button">開く</button>
          </KanbanCard>
        </KanbanColumn>
        <KanbanColumn value="doing" />
      </Kanban>,
    )
    const start = center(cardEl('a'))
    down(cardEl('a'), start)
    send('pointermove', { clientX: start.clientX + 2, clientY: start.clientY + 2 })
    expect(cardEl('a')).not.toHaveAttribute('data-dragging')
    send('pointerup', start)
    const button = screen.getByRole('button', { name: '開く' })
    down(button, start)
    send('pointermove', { clientX: 170, clientY: 60 })
    expect(cardEl('a')).not.toHaveAttribute('data-dragging')
    send('pointerup', { clientX: 170, clientY: 60 })
  })

  it('starts a touch drag only after a long press without movement', () => {
    vi.useFakeTimers()
    mockLayout()
    render(<Board />)
    const start = center(cardEl('a'))
    down(cardEl('a'), start, 'touch')
    send('pointermove', { clientX: start.clientX + 30, clientY: start.clientY })
    act(() => vi.advanceTimersByTime(450))
    expect(cardEl('a')).not.toHaveAttribute('data-dragging')
    send('pointerup', start)

    down(cardEl('a'), start, 'touch')
    act(() => vi.advanceTimersByTime(450))
    expect(cardEl('a')).toHaveAttribute('data-dragging')
    send('pointercancel', start)
    expect(cardEl('a')).not.toHaveAttribute('data-dragging')
  })

  it('does not start on readonly boards or locked cards', () => {
    mockLayout()
    const { unmount } = render(<Board readonly />)
    down(cardEl('a'), center(cardEl('a')))
    send('pointermove', center(cardEl('d')))
    expect(cardEl('a')).not.toHaveAttribute('data-dragging')
    send('pointerup', center(cardEl('d')))
    unmount()
    render(<Board lockedCard="c" />)
    down(cardEl('c'), center(cardEl('c')))
    send('pointermove', center(cardEl('d')))
    expect(cardEl('c')).not.toHaveAttribute('data-dragging')
    send('pointerup', center(cardEl('d')))
    expect(order()).toEqual(INITIAL)
  })
})

describe('moveCard', () => {
  it('returns a new board with the card moved, leaving the input untouched', () => {
    const board = { todo: ['a', 'b'], done: ['c'] }
    expect(moveCard(board, { value: 'a', to: 'done', index: 1 })).toEqual({ todo: ['b'], done: ['c', 'a'] })
    expect(moveCard(board, { value: 'b', to: 'todo', index: 0 })).toEqual({ todo: ['b', 'a'], done: ['c'] })
    expect(board).toEqual({ todo: ['a', 'b'], done: ['c'] })
  })

  it('supports object cards with keyOf and ignores unknown targets', () => {
    const board = { todo: [{ id: 'a' }], done: [] as { id: string }[] }
    expect(moveCard(board, { value: 'a', to: 'done', index: 5 }, (c) => c.id)).toEqual({ todo: [], done: [{ id: 'a' }] })
    expect(moveCard(board, { value: 'a', to: 'nope', index: 0 }, (c) => c.id)).toEqual(board)
  })
})

describe('Kanban accessibility', () => {
  it('has no axe violations (normal and while choosing a target)', async () => {
    const user = userEvent.setup()
    const { container } = render(<Board />)
    expect(await axe(container)).toHaveNoViolations()
    await user.click(part(cardEl('a'), 'move')!)
    expect(await axe(container)).toHaveNoViolations()
  })
})
