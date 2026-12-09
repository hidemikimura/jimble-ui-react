// title: サブメニュー
import { Button, DropdownMenu, MenuItem, MenuSeparator, toast } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <DropdownMenu trigger={<Button>ファイル</Button>} onSelect={(value) => toast('選ばれた項目: ' + value)}>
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
  )
}
