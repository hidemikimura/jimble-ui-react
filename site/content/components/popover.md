---
title: Popover
group: オーバーレイ
description: ボタンの近くに開く、操作できる小さなパネル
---

`Popover` は、ボタンの近くに、操作できる小さなパネルを開きます。絞り込みの条件・その場での確認・表示の設定など、1 つの作業で完結する中身に使います。モーダルではないので、開いている間も背面を操作できます。

- トリガーは `trigger` に渡します（`Button` など）。押すと開閉します。`aria-haspopup="dialog"`・`aria-expanded`・`aria-controls` は部品が足します。
- パネルには、見出し（`heading`）か名前（`label`）を付けます。支援技術には、モーダルでないダイアログ（`role="dialog"`）として伝わります。
- 開くと、`data-autofocus` の付いた要素、なければ中の最初のフォーカスできる要素にフォーカスが移ります（React の `autoFocus` は属性を出さず、隠れたパネルではフォーカスできないので、`data-autofocus` を使います）。
- 閉じ方: Esc・外側のクリック・Tab でパネルの外へ出る・`data-popover-close` を付けた要素・見出しの横の × ボタン（`hideCloseButton` で消せます）・トリガーの押し直し。中のセレクトやコンボボックスを開いても閉じません。閉じると `onClose(reason)` が理由つきで呼ばれます。
- 処理が終わったときにコードで閉じるには、`open` と `onOpenChange` で制御します（下の絞り込みの例）。
- 位置は `placement`（`bottom-start`（既定）・`bottom-end`・`top-start`・`top-end`）。画面に収まらないときは反転します。

| 似た部品                           | 使い分け                                                 |
| ---------------------------------- | -------------------------------------------------------- |
| [DropdownMenu](../dropdown-menu/)  | 操作の一覧から 1 つを選んで実行する                      |
| [Tooltip](../tooltip/)             | 短い補足の文字だけ（操作できる中身は置けない）           |
| [Dialog](../dialog/)               | ほかの操作を止めて答えてほしい（モーダル）。長いフォーム |

## 使い方

::example popover/filter

::example popover/confirm

::example popover/info

## Do / Don't

::dos popover

## API

::api Popover
