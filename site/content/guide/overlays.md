---
title: オーバーレイの仕組み
order: 4
description: ダイアログ・メニュー・セレクト・ポップオーバー・通知が共通で守っていること
---

ダイアログ、ドロワー、ドロップダウンメニュー、セレクトの一覧、ポップオーバー、ツールチップ、通知は、ブラウザの標準機能を使って表示しています。自前で `z-index` やフォーカスの閉じ込めを実装していません。React のポータル（`createPortal`）も、通知（`<Toaster />`）のほかは使っていません。部品は置いた場所の DOM に残ったまま、最前面（トップレイヤー）に表示されます。

## 使っている標準機能

| 部品                                                           | 標準機能                          | ブラウザが行うこと                                         |
| -------------------------------------------------------------- | --------------------------------- | ---------------------------------------------------------- |
| Dialog・Drawer・CommandPalette                                 | `<dialog>` の `showModal()`       | 最前面への表示、背面の inert 化、フォーカスの閉じ込め、Esc |
| DropdownMenu・Select・Popover・DateInput・ColorInput の一覧    | Popover API（`popover="auto"`）   | 最前面への表示、外側クリックと Esc で閉じる                |
| Combobox の候補・Tooltip・Toast                                | Popover API（`popover="manual"`） | 最前面への表示（開閉は部品が決める）                       |

最前面の順番は「あとから開いたものが上」です。ダイアログの中で開いたメニューは、自然にダイアログの上に出ます。

置いた場所の DOM に残るので、CSS の継承もそのまま効きます。`data-jimble-theme`・`data-jimble-density`・`color-scheme` を付けた要素の中で開いたメニューやダイアログは、その指定に従います（[テーマとカスタマイズ](../theming/)）。

## 開閉の書き方

開閉は、ほかの値と同じく、制御と非制御の両方で書けます。

```tsx
import { useState } from 'react'
import { Button, Dialog } from '@hidemikimura/jimble-ui-react'

export function DeleteButton() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="danger" onClick={() => setOpen(true)}>
        削除
      </Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        alert
        title="注文を削除しますか？"
        footer={
          <>
            <Button data-dialog-close>キャンセル</Button>
            <Button variant="danger" onClick={() => setOpen(false)}>
              削除する
            </Button>
          </>
        }
      >
        削除した注文は元に戻せません。
      </Dialog>
    </>
  )
}
```

- `onOpenChange(open, reason)` は、利用者の操作で開閉が変わろうとしたときに呼ばれます。制御にしたら、ここで state を更新しないと閉じません。
- Dialog・Drawer は、閉じる前に `onCloseRequest` を呼びます。`request.preventDefault()` すると閉じません（保存していない変更があるときの確認など）。
- `data-dialog-close` を付けた要素をクリックすると閉じます。Popover では `data-popover-close` です。

## 位置の決まり方

メニュー・セレクト・コンボボックス・日付・色の一覧・ポップオーバー・ツールチップは、CSS Anchor Positioning でトリガーの近くに置かれ、画面に収まらないときは反転します。JavaScript による位置の計算はありません（Chrome / Edge 125 以降、Firefox 147 以降、Safari 26 以降で動きます）。

## フォーカス

- 開くと、フォーカスは中へ移ります。ダイアログ・ドロワー・ポップオーバーは `data-autofocus`（または `autofocus` 属性）の要素、無ければ最初のフォーカスできる要素へ。メニューは最初の項目、セレクトは選択中の選択肢へ移ります。
- React の `autoFocus` は HTML の属性を出さないので、ダイアログの中の最初のフォーカス先は `data-autofocus` で指定します。
- 閉じると、開く前にフォーカスしていた要素（メニュー・セレクト・ポップオーバーはトリガー）に戻ります。
- ダイアログはネイティブの機能で、背面にフォーカスが出ません。メニューとセレクトは、Tab で閉じてトリガーの次の要素へ進みます。
- ダイアログ・ドロワー・コマンドパレットが開いている間は、背面のスクロールを止めます（重ねて開いても、すべて閉じるまで止まったままです）。

## 閉じる操作

| 操作         | Dialog・Drawer                                                                     | Menu・Select                 | Popover                    |
| ------------ | ---------------------------------------------------------------------------------- | ---------------------------- | -------------------------- |
| Esc          | `onCloseRequest` → 閉じる                                                          | 閉じてトリガーに戻る         | 閉じてトリガーに戻る       |
| 外側クリック | 背景クリックで `onCloseRequest`（押下と解放の両方が背景のとき）。`alert`・`staticBackdrop` では閉じない | 閉じる                       | 閉じる                     |
| Tab          | 背面には出ない                                                                     | 閉じてトリガーの次へ進む     | パネルの外へ出ると閉じる   |
| 項目の選択   | —                                                                                  | 実行して閉じる               | —                          |

**IME の変換中の Esc** は、変換の取り消しなので、ダイアログ・ポップオーバーを閉じません。変換中の Enter や先頭文字検索も、メニュー・セレクト・コマンドパレットでは無視されます。

## 通知（Toast）とダイアログ

モーダルダイアログが開くと、その外は inert になります。外に置かれた通知は、操作も読み上げもできなくなります。そのため、`<Toaster />` の領域は、開いているいちばん上のモーダル（Dialog・Drawer・CommandPalette）の中へ移動して表示され、閉じると `document.body` に戻ります。中身の状態は移動しても保たれます。

```tsx
// アプリに 1 つだけ。置く場所はどこでもよい（document.body にポータルで描かれる）
<Toaster placement="bottom-end" />
```

通知・アラート・ダイアログ・空の状態のどれで伝えるかは、[知らせ方の選び方](../messages/) を参照してください。

## 制約

- 位置の反転はブラウザの機能に任せているため、複雑な条件（ずらして収める、最大サイズを計算するなど）は行いません。メニューと一覧は `max-height` とスクロールで収めます。
- 上記の標準機能に未対応の古いブラウザは、対象外です。
