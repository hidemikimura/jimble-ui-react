<!-- 生成物: scripts/gen-skill.ts が作る。直接編集しない。 -->

# オーバーレイ・通知

ダイアログ・ドロワー・ポップオーバー・コマンドパレット・ツールチップ・メニュー・通知と、結果・警告・エラー・空の状態の知らせ方。

## 知らせ方の選び方

同じ種類の知らせは、いつも同じ部品で出す。1 回の操作で複数を同時に出さない。

- 操作の結果（保存した・削除した）→ `toast()`。失敗は `toast.danger()`（自動で消えない）。やり直せるなら `action`。
- 項目ごとの入力の誤り → `Field` の `error` / `validate`（`references/forms.md`）。誤りの要約・画面の一部への注意 → その部分の上に `Alert`（`variant`: info / success / warning / danger、`title`・`actions`・`dismissible`）。
- 画面・アプリ全体に関わること（保守・期限・障害）→ `Banner`（`variant`: info / warning / danger）。`AppShell` の中なら `banner` prop に渡す（ヘッダーの上に出る）。閉じたことを覚えるのはアプリ。
- 先へ進む前に答えが要ること（削除の確認）→ `Dialog` の `alert`。
- データがない（0 件・検索の結果なし）→ `EmptyState`（`heading` = 何がないか、`description` = 次にすること、`actions`、`icon`）。表が空なら `Table` の `empty` に渡す。読み込み中 → `Skeleton` / `Spinner` / `Progress`。状態 → `Badge`。
- 文章は「何が起きたか」と「次に何をすればよいか」を書く（「エラーが発生しました」だけにしない）。色だけで重さを伝えない。
- 重要な情報を通知だけに載せない（自動で消える）。画面内にも `Alert` などで出す。

## Dialog

- ネイティブの `<dialog>` の `showModal()`。開閉は `open` + `onOpenChange(open, reason)`（制御）か `defaultOpen`。`el.show()` のようなメソッドは無い。
- **名前が必要**: `title`、`aria-label`、`aria-labelledby` のどれか。`description` は本文の先頭に出て `aria-describedby` になる。ボタンは `footer`、幅は `size`（sm / md / lg）。
- 中の要素に `data-dialog-close` を付けると、クリックで閉じる（`onOpenChange(false, 'action')`）。
- 閉じる前に `onCloseRequest(request)`（`reason`: `escape` / `backdrop` / `action`）。`request.preventDefault()` で止める（未保存の変更など）。閉じたあとに `onClose(reason, returnValue)`。親が `open` を `false` にしたときの `reason` は `api`。
- 確認など応答が必須のものは `alert`（`role="alertdialog"`、背景クリックで閉じない）。**最初のフォーカスは `data-autofocus`**（React の `autoFocus` は属性を出さないので効かない）。破壊的な操作では安全な側のボタンに付ける。
- `staticBackdrop` で背景クリックを無効、`hideCloseButton` で × を消す。IME の変換中の Esc では閉じない。

## Drawer

- 画面の端から出るモーダル（サイドモーダル・スライドパネル・ボトムシート）。**props と挙動は `Dialog` と同じ**（`title`・`footer`・`data-dialog-close`・`onCloseRequest` など）。
- 位置は `placement`（`end` 右・既定 / `start` / `top` / `bottom`）、幅は `size`（sm 20rem / md 28rem / lg 40rem）。
- 確認・短い入力は Dialog、詳細・絞り込み・編集フォームは Drawer。非モーダル（背面を操作しながら見せる）は未対応。

## Popover

- ボタンの近くに開く、操作できる小さなパネル（モーダルではない）。絞り込みの条件・その場での確認・表示の設定など。
- トリガーは `trigger`（要素 1 つ。`Button` など）。名前は `heading`（表示する）か `label`。
- 開くと `data-autofocus` の要素、なければ最初のフォーカスできる要素へ。Esc・外側クリック・Tab で外へ出る・`data-popover-close` の要素・× ボタン（`hideCloseButton`）で閉じ、`onClose(reason)`。中のセレクト・コンボボックスを開いても閉じない。
- 処理が終わったらコードで閉じる → `open` + `onOpenChange` で制御する。
- `placement`（`bottom-start` 既定 / `bottom-end` / `top-start` / `top-end`）。
- 操作の一覧なら `DropdownMenu`、長いフォームや答えが必須の確認なら `Dialog`。

## CommandPalette

- ページや操作を名前で探して実行する、モーダルの検索窓（管理画面に 1 つ）。**全部入りの入口から import する**（元の Web Components 版と違い、別の入口は無い）。
- コマンドは子の `<Command>`（名前は中身の文字か `label`。`value`・`group`・`keywords`（読み）・`icon`・`shortcut`（表示だけ）・`href`・`disabled`・`onSelect`）か `commands`（配列）。
- 開閉は `open` / `onOpenChange` / `defaultOpen`。`hotkey="mod+k"` で Ctrl+K / ⌘K（**既定では付かない**）。ボタンにキーを表示するなら `formatHotkey('mod+k')`。
- 選ぶと `Command` の `onSelect` → パレットの `onSelect(value, details)` の順に呼ばれて閉じる（`details.preventDefault()` で閉じず移動もしない）。`href` は既定で `location.assign()`。**ルーターで移動するなら `onNavigate={(href) => navigate(href)}`**。
- サーバーで探すなら `load`（Combobox と同じ形。`loadDelay`・`loadMinLength`・`onLoadError`）。`load` を渡すと子の `Command` と `commands` は使われない。
- 値を選ぶ入力欄には使わない（`Combobox`）。

## Tooltip

- `<Tooltip text="説明" placement="top|bottom|left|right">` で、**フォーカスできる要素を 1 つ**囲む（ネイティブの `<button>`・`<a>`、`Button`）。ほかの部品・自作の部品は、受け取った `aria-describedby` をフォーカスを受ける要素へ渡すものだけ。
- `multiline`（改行は `\n`）・`delay`（既定 300ms）・`disabled`。ホバーとフォーカスで出て、Esc で消える。
- 補足だけを入れる（重要な情報・操作は入れない。`text` は文字だけ）。**アイコンだけのボタンの名前は `aria-label`**（ツールチップではない）。入力欄の説明は `Field` の `hint`。

## DropdownMenu

- トリガーは `trigger`（要素 1 つ）。項目は子の `MenuItem`（`value`・`href`・`onSelect`・`variant`・`prefix`（アイコン）・`disabled`）、区切りは `MenuSeparator`。
- 選ぶと項目の `onSelect` → メニューの `onSelect(value, event)` の順に呼ばれて閉じる。`event.preventDefault()` で閉じない。`event.item` は選ばれた項目の要素。
- `href` の項目は `<a role="menuitem">` で、選ぶと遷移する。
- **サブメニュー**: `MenuItem` の `submenu` に `MenuItem` / `MenuSeparator` を渡す（入れ子も可）。サブメニューの項目を選んでも `DropdownMenu` の `onSelect` が呼ばれる。開く側の項目では `onSelect` は呼ばれない（`value`・`href` も使わない）。
- チェック付き項目は未対応。

## toast() / Toaster

- アプリに **`<Toaster />` を 1 つだけ**置く（`placement`: `top-start` / `top` / `top-end` / `bottom-start` / `bottom` / `bottom-end`。既定 `bottom-end`）。
- `toast('保存しました')`・`toast.success(message, options?)`（`info` / `warning` / `danger` も）・`toast({ message, variant, title, duration, dismissible, action: { label, onClick }, onDismiss })`。フックではないので、部品の外からも呼べる。
- 既定は info / success 5 秒、warning 8 秒。**danger と `action` 付きは自動で消えない**。`duration: 0` は消えない。
- 戻り値は `{ id, dismiss() }`。`toast.dismiss(id)` / `toast.dismissAll()`。
- ダイアログの中で出しても、読み上げ・操作できる（通知の領域がモーダルの中へ移る）。

### 確認ダイアログ（破壊的な操作）

```tsx
import { useState } from 'react'
import { Button, Dialog, toast } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="danger" onClick={() => setOpen(true)}>
        削除する
      </Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        alert
        size="sm"
        title="この注文を削除しますか？"
        footer={
          <>
            {/* React の autoFocus は属性を出さないので、data-autofocus で最初のフォーカス先を決める */}
            <Button data-autofocus data-dialog-close>
              キャンセル
            </Button>
            <Button
              variant="danger"
              data-dialog-close
              onClick={() => toast({ message: '注文を削除しました', variant: 'success' })}
            >
              削除する
            </Button>
          </>
        }
      >
        削除すると元に戻せません。
      </Dialog>
    </>
  )
}
```

### ドロワー（絞り込みフォーム）

```tsx
import { useState } from 'react'
import { Button, Drawer, Field, Input, Option, Select, Stack } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>絞り込み</Button>
      <Drawer
        open={open}
        onOpenChange={setOpen}
        title="絞り込み"
        placement="start"
        size="sm"
        footer={
          <>
            <Button data-dialog-close>キャンセル</Button>
            <Button variant="primary" data-dialog-close>
              適用
            </Button>
          </>
        }
      >
        <form>
          <Stack gap={4}>
            <Field label="キーワード">
              <Input name="q" autoComplete="off" />
            </Field>
            <Field label="状態">
              <Select name="status" placeholder="すべて">
                <Option value="open">未対応</Option>
                <Option value="done">完了</Option>
              </Select>
            </Field>
          </Stack>
        </form>
      </Drawer>
    </>
  )
}
```

### ポップオーバー（その場で確認する）

```tsx
import { Button, Popover, Stack, toast } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Popover
      heading="この下書きを削除しますか？"
      placement="bottom-end"
      trigger={<Button variant="danger">削除</Button>}
    >
      <Stack gap={4}>
        <p style={{ margin: 0 }}>削除した下書きは、元に戻せません。</p>
        <Stack direction="horizontal" gap={2} justify="end">
          {/* 開いたときは、安全な側のボタンにフォーカスする */}
          <Button data-popover-close data-autofocus>
            キャンセル
          </Button>
          <Button
            variant="danger"
            data-popover-close
            onClick={() => toast.success('下書きを削除しました')}
          >
            削除する
          </Button>
        </Stack>
      </Stack>
    </Popover>
  )
}
```

### メニュー

```tsx
import { Button, DropdownMenu, Icon, MenuItem, MenuSeparator, toast } from '@hidemikimura/jimble-ui-react'
import { chevronDown } from '@hidemikimura/jimble-ui-react/icons'

export default function Example() {
  return (
    <DropdownMenu
      trigger={<Button suffix={<Icon icon={chevronDown} />}>操作</Button>}
      onSelect={(value) => toast('選ばれた項目: ' + value)}
    >
      <MenuItem value="edit">編集</MenuItem>
      <MenuItem value="copy">複製</MenuItem>
      <MenuItem value="archive" disabled>
        アーカイブ（無効）
      </MenuItem>
      <MenuSeparator />
      <MenuItem value="delete" variant="danger">
        削除
      </MenuItem>
    </DropdownMenu>
  )
}
```

### コマンドパレット

```tsx
import { useState } from 'react'
import { Button, Command, CommandPalette, Icon, toast } from '@hidemikimura/jimble-ui-react'
import {
  arrowDownTray,
  cog6Tooth,
  magnifyingGlass,
  plus,
  shoppingCart,
  users,
} from '@hidemikimura/jimble-ui-react/icons'

export default function Example() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button prefix={<Icon icon={magnifyingGlass} />} onClick={() => setOpen(true)}>
        コマンドを探す
      </Button>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        hotkey="mod+k"
        onSelect={(_value, details) => toast('実行: ' + details.item.label)}
      >
        <Command value="orders" group="ページ" icon={<Icon icon={shoppingCart} />} keywords="ちゅうもん">
          注文の一覧
        </Command>
        <Command value="customers" group="ページ" icon={<Icon icon={users} />} keywords="こきゃく">
          顧客の一覧
        </Command>
        <Command value="settings" group="ページ" icon={<Icon icon={cog6Tooth} />} keywords="せってい">
          設定
        </Command>
        <Command
          value="new-order"
          group="操作"
          icon={<Icon icon={plus} />}
          shortcut="⌘N"
          keywords="ちゅうもん とうろく"
        >
          注文を登録
        </Command>
        <Command value="export" group="操作" icon={<Icon icon={arrowDownTray} />} keywords="しーえすぶい">
          CSV に書き出す
        </Command>
      </CommandPalette>
    </>
  )
}
```

### 通知（種別・見出し・操作・表示時間）

```tsx
import { Button, Stack, toast } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Stack direction="horizontal" gap={2} wrap>
      <Button
        onClick={() =>
          toast({
            title: '削除しました',
            message: '注文 #1024',
            variant: 'success',
            action: { label: '元に戻す', onClick: () => toast('元に戻しました') },
          })
        }
      >
        元に戻せる通知
      </Button>
      <Button onClick={() => toast({ message: '2 秒で消えます', duration: 2000 })}>2 秒で消える</Button>
      <Button onClick={() => toast({ message: '自分で閉じるまで残ります', duration: 0 })}>消えない通知</Button>
    </Stack>
  )
}
```

### 空の状態

```tsx
import { Button, Card, EmptyState, Icon } from '@hidemikimura/jimble-ui-react'
import { inbox, plus } from '@hidemikimura/jimble-ui-react/icons'

export default function Example() {
  return (
    <Card>
      <EmptyState
        heading="注文はまだありません"
        description="注文を受け付けると、ここに一覧で表示されます。"
        icon={<Icon icon={inbox} size="lg" />}
        actions={
          <>
            <Button variant="primary" prefix={<Icon icon={plus} />}>
              注文を登録
            </Button>
            <Button>CSV から取り込む</Button>
          </>
        }
      />
    </Card>
  )
}
```
