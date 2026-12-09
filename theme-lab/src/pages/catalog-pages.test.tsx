// 部品一覧・コントラストのページの煙テスト（描画できること、色の変化で計算し直すこと）
import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PAIRS } from '../pairs'
import { SCHEME_EVENT } from '../scheme'
import { Components } from './Components'
import { Contrast } from './Contrast'

// jsdom には canvas が無いので、色の計算は差し替える（ダークだけ不足にする）
const contrastOfVars = vi.fn((_fg: string, _bg: string, scheme?: string): number | null => (scheme === 'dark' ? 2 : 7))
vi.mock('../color', () => ({
  contrastOfVars: (fg: string, bg: string, scheme?: string) => contrastOfVars(fg, bg, scheme),
}))

describe('Components page', () => {
  it('renders every section and the table of contents', () => {
    // Arrange・Act
    render(<Components params={{}} />)

    // Assert
    expect(screen.getByRole('heading', { name: '部品一覧' })).toBeInTheDocument()
    const toc = screen.getByRole('navigation', { name: 'このページの目次' })
    expect(within(toc).getAllByRole('button')).toHaveLength(17)
    for (const id of ['sec-button', 'sec-badge', 'sec-icon', 'sec-alert', 'sec-overlay', 'sec-nav', 'sec-data', 'st-input', 'st-dual']) {
      expect(document.getElementById(id)).not.toBeNull()
    }
    expect(screen.getByRole('heading', { name: '入力部品の状態' })).toBeInTheDocument()
    expect(screen.getAllByText('入力内容を確認してください').length).toBeGreaterThan(0)
  })

  it('scrolls to the section when a table of contents button is clicked', async () => {
    // Arrange
    const user = userEvent.setup()
    render(<Components params={{}} />)
    const target = document.getElementById('st-input')!
    const scroll = vi.fn()
    target.scrollIntoView = scroll

    // Act
    await user.click(within(screen.getByRole('navigation', { name: 'このページの目次' })).getByRole('button', { name: 'Input' }))

    // Assert
    expect(scroll).toHaveBeenCalled()
  })

  it('opens the dialog from its button', async () => {
    // Arrange
    const user = userEvent.setup()
    render(<Components params={{}} />)

    // Act
    await user.click(screen.getByRole('button', { name: 'ダイアログ' }))

    // Assert
    expect(screen.getByText('ダイアログの面・見出し・フッターの見え方です。')).toBeVisible()
  })
})

describe('Contrast page', () => {
  beforeEach(() => contrastOfVars.mockClear())

  it('lists every pair with results for light and dark', () => {
    // Arrange・Act
    render(<Contrast params={{}} />)

    // Assert
    expect(screen.getByRole('heading', { name: 'コントラスト' })).toBeInTheDocument()
    expect(screen.getAllByRole('row')).toHaveLength(PAIRS.length + 1)
    expect(screen.getAllByText('合格')).toHaveLength(PAIRS.length)
    expect(screen.getAllByText('不足')).toHaveLength(PAIRS.length)
    expect(screen.getByText(`基準を満たしていない組み合わせがあります（ダーク ${PAIRS.length} 件）。`)).toBeInTheDocument()
  })

  it('recomputes when the scheme or the root style changes', async () => {
    // Arrange
    render(<Contrast params={{}} />)
    const calls = contrastOfVars.mock.calls.length

    // Act
    act(() => {
      window.dispatchEvent(new Event(SCHEME_EVENT))
    })
    const afterScheme = contrastOfVars.mock.calls.length
    await act(async () => {
      document.documentElement.style.setProperty('--jimble-color-text', '#000')
      await Promise.resolve()
    })

    // Assert
    expect(afterScheme).toBeGreaterThan(calls)
    expect(contrastOfVars.mock.calls.length).toBeGreaterThan(afterScheme)
    document.documentElement.style.removeProperty('--jimble-color-text')
  })

  it('reports success when every pair passes', () => {
    // Arrange
    contrastOfVars.mockImplementation(() => 10)

    // Act
    render(<Contrast params={{}} />)

    // Assert
    expect(screen.getByText(`すべて基準を満たしています（${PAIRS.length} 件 × ライト・ダーク）。`)).toBeInTheDocument()
  })
})
