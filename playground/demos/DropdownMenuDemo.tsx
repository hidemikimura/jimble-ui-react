import { Button, Icon, toast } from '../../src'
import { chevronDown, pencil, trash } from '../../src/icons'
import { DropdownMenu, MenuItem, MenuSeparator } from '../../src'

export const title = 'DropdownMenu'

const chevron = <Icon icon={chevronDown} size="sm" />
const notify = (value: string) => toast(`選ばれた項目: ${value}`)

export default function DropdownMenuDemo() {
  return (
    <>
      {/* 基本 */}
      <div className="pg-row">
        <DropdownMenu trigger={<Button suffix={chevron}>操作</Button>} onSelect={notify}>
          <MenuItem value="edit" prefix={<Icon icon={pencil} size="sm" />}>
            編集
          </MenuItem>
          <MenuItem value="copy">複製</MenuItem>
          <MenuItem value="archive" disabled>
            アーカイブ（無効）
          </MenuItem>
          <MenuSeparator />
          <MenuItem value="delete" variant="danger" prefix={<Icon icon={trash} size="sm" />}>
            削除
          </MenuItem>
        </DropdownMenu>
        {/* リンクの項目（href） */}
        <DropdownMenu label="アカウント" trigger={<Button variant="ghost" suffix={chevron}>アカウント</Button>} onSelect={notify}>
          <MenuItem href="https://github.com/hidemikimura/jimble-ui" target="_blank">
            GitHub を開く
          </MenuItem>
          <MenuItem href="#dropdown-menu" value="settings">
            設定
          </MenuItem>
          <MenuSeparator />
          <MenuItem value="logout">ログアウト</MenuItem>
        </DropdownMenu>
      </div>
      {/* 開く位置（placement）— 画面に収まらないときは反転します */}
      <div className="pg-row">
        {(['bottom-start', 'bottom-end', 'top-start', 'top-end'] as const).map((placement) => (
          <DropdownMenu key={placement} placement={placement} trigger={<Button suffix={chevron}>{placement}</Button>}>
            <MenuItem>項目 1</MenuItem>
            <MenuItem>項目 2</MenuItem>
          </DropdownMenu>
        ))}
      </div>
      {/* サブメニュー */}
      <div className="pg-row">
        <DropdownMenu trigger={<Button>ファイル</Button>} onSelect={notify}>
          <MenuItem value="new">新規作成</MenuItem>
          <MenuItem value="open">開く</MenuItem>
          <MenuItem
            submenu={
              <>
                <MenuItem value="mail">メールで送る</MenuItem>
                <MenuItem value="link">リンクをコピー</MenuItem>
              </>
            }
          >
            共有
          </MenuItem>
          <MenuItem
            submenu={
              <>
                <MenuItem value="pdf">PDF</MenuItem>
                <MenuItem
                  submenu={
                    <>
                      <MenuItem value="csv">CSV</MenuItem>
                      <MenuItem value="xlsx">Excel（.xlsx）</MenuItem>
                    </>
                  }
                >
                  表計算
                </MenuItem>
              </>
            }
          >
            書き出し
          </MenuItem>
          <MenuSeparator />
          <MenuItem value="delete" variant="danger">
            削除
          </MenuItem>
        </DropdownMenu>
      </div>
    </>
  )
}
