// 画面の例のページが描画でき、主な操作が動くかを確かめる（見た目はブラウザで確認する）
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Toaster } from '@hidemikimura/jimble-ui-react'
import { Dashboard } from './Dashboard'
import { Forms } from './Forms'
import { KanbanPage } from './KanbanPage'
import { Login } from './Login'
import { OrderDetail } from './OrderDetail'
import { Orders } from './Orders'

const NO_PARAMS = { params: {} }

describe('sample pages', () => {
  it('renders the dashboard with stats and recent orders', () => {
    // Arrange / Act
    render(<Dashboard {...NO_PARAMS} />)

    // Assert
    expect(screen.getByRole('heading', { name: 'ダッシュボード' })).toBeInTheDocument()
    expect(screen.getByText('¥4,820,000')).toBeInTheDocument()
    const table = screen.getByRole('table', { name: '最近の注文' })
    expect(within(table).getAllByRole('row')).toHaveLength(6)
  })

  it('pages, filters and sorts the orders table', async () => {
    // Arrange
    const user = userEvent.setup()
    render(<Orders {...NO_PARAMS} />)
    const table = () => screen.getByRole('table', { name: '注文一覧' })
    const firstId = () => within(table()).getAllByRole('row')[1]!.textContent

    // Assert: 既定は注文番号の降順・10 件
    expect(within(table()).getAllByRole('row')).toHaveLength(11)
    expect(firstId()).toContain('#1048')

    // Act: 並べ替え（昇順）
    await user.click(within(table()).getByRole('button', { name: /注文番号/ }))
    expect(firstId()).toContain('#1001')

    // Act: キーワードで絞り込み
    await user.type(screen.getByRole('textbox', { name: 'キーワード' }), '1010')
    expect(within(table()).getAllByRole('row')).toHaveLength(2)
  })

  it('switches the orders tab and resets to the first page', async () => {
    // Arrange
    const user = userEvent.setup()
    render(<Orders {...NO_PARAMS} />)

    // Act
    await user.click(screen.getByRole('tab', { name: 'キャンセル' }))

    // Assert: キャンセルの注文だけ
    const rows = within(screen.getByRole('table', { name: '注文一覧' })).getAllByRole('row').slice(1)
    expect(rows.length).toBeGreaterThan(0)
    for (const row of rows) expect(row).toHaveTextContent('キャンセル')
  })

  it('shows the order for the id and falls back to the first order for an unknown id', () => {
    // Arrange / Act
    const { unmount } = render(<OrderDetail params={{ id: '1040' }} />)

    // Assert
    expect(screen.getByRole('heading', { name: '注文 #1040' })).toBeInTheDocument()
    unmount()
    render(<OrderDetail params={{ id: 'nope' }} />)
    expect(screen.getByRole('heading', { name: '注文 #1048' })).toBeInTheDocument()
  })

  it('confirms cancelling an order and shows a toast', async () => {
    // Arrange
    const user = userEvent.setup()
    render(
      <>
        <OrderDetail params={{ id: '1048' }} />
        <Toaster />
      </>,
    )

    // Act
    await user.click(screen.getByRole('button', { name: 'キャンセル' }))
    await user.click(await screen.findByRole('button', { name: 'キャンセルする' }))

    // Assert
    expect(await screen.findByText('注文をキャンセルしました')).toBeInTheDocument()
  })

  it('shows field errors when checking the form', async () => {
    // Arrange
    const user = userEvent.setup()
    render(<Forms {...NO_PARAMS} />)

    // Assert: サーバーのエラーは最初から出る
    expect(screen.getByText('サーバーのエラー: この値は使われています')).toBeInTheDocument()

    // Act
    await user.click(screen.getByRole('button', { name: 'エラー表示を確認' }))

    // Assert: 独自の検証のエラーが出る
    expect(await screen.findByText('社用アドレス（@example.com）を入力してください。')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: '無効化した入力欄' })).toBeDisabled()
  })

  it('renders the login screen with its error', () => {
    // Arrange / Act
    render(<Login {...NO_PARAMS} />)

    // Assert
    expect(screen.getByRole('heading', { name: 'ログイン' })).toBeInTheDocument()
    expect(screen.getByText('メールアドレスまたはパスワードが正しくありません。')).toBeInTheDocument()
  })

  it('renders an editable and a readonly kanban board', () => {
    // Arrange / Act
    render(<KanbanPage {...NO_PARAMS} />)

    // Assert: 編集できるボードだけ、列に追加ボタンがある
    expect(screen.getAllByText('請求書の送付')).toHaveLength(2)
    expect(screen.getAllByRole('button', { name: /にカードを追加$/ })).toHaveLength(4)
  })
})
