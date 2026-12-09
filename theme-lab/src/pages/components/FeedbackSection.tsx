// 部品一覧: 木・ポップオーバー・コマンドパレット・進み具合・仮の表示・空の状態・切り替え
import { useState } from 'react'
import {
  Button,
  Card,
  Command,
  CommandPalette,
  EmptyState,
  Icon,
  Popover,
  Progress,
  Radio,
  RadioGroup,
  Skeleton,
  Stack,
  Switch,
  Tree,
  TreeItem,
} from '@hidemikimura/jimble-ui-react'
import { inbox, pencilSquare, plus, tableCells } from '@hidemikimura/jimble-ui-react/icons'

function PaletteSample() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>コマンドパレットを開く（Ctrl+K / ⌘K）</Button>
      <CommandPalette open={open} onOpenChange={setOpen} hotkey="mod+k">
        <Command value="orders" group="ページ" icon={<Icon icon={tableCells} size="sm" />}>
          注文の一覧
        </Command>
        <Command value="forms" group="ページ" icon={<Icon icon={pencilSquare} size="sm" />}>
          入力フォーム
        </Command>
        <Command value="new" group="操作" icon={<Icon icon={plus} size="sm" />} shortcut="⌘N">
          注文を登録
        </Command>
      </CommandPalette>
    </>
  )
}

export function FeedbackSection() {
  return (
    <Card
      className="section"
      id="sec-feedback"
      header={<h3>木・ポップオーバー・進み具合・仮の表示・空の状態・切り替え</h3>}
    >
      <Stack gap={5}>
        <Popover heading="表示の設定" trigger={<Button>ポップオーバーを開く</Button>}>
          <Stack gap={3}>
            <Switch defaultChecked>件数を表示する</Switch>
            <Button data-popover-close variant="primary">
              閉じる
            </Button>
          </Stack>
        </Popover>
        <Tree aria-label="カテゴリ" selection="multiple" defaultValue={['veg']} guides>
          <TreeItem label="食品" value="food" defaultExpanded>
            <TreeItem label="野菜" value="veg" />
            <TreeItem label="果物" value="fruit" />
          </TreeItem>
          <TreeItem label="家電" value="appliance" />
        </Tree>
        <PaletteSample />
        <Progress label="取り込み" value={45} showValue />
        <Progress label="準備中" variant="success" />
        <RadioGroup appearance="segmented" aria-label="表示の切り替え" defaultValue="list">
          <Radio value="list">一覧</Radio>
          <Radio value="card">カード</Radio>
          <Radio value="calendar">カレンダー</Radio>
        </RadioGroup>
        <div aria-busy="true">
          <Skeleton variant="circle" />
          <Skeleton lines={3} className="catalog-gap" />
        </div>
        <EmptyState
          heading="注文はまだありません"
          description="最初の注文を登録しましょう。"
          icon={<Icon icon={inbox} />}
          actions={<Button variant="primary">注文を登録</Button>}
        />
      </Stack>
    </Card>
  )
}
