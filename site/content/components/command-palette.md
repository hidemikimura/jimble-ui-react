---
title: CommandPalette
group: オーバーレイ
description: ページや操作を名前で探して実行する、モーダルの検索窓
---

`CommandPalette` は、管理画面のどこからでも、ページ（「注文の一覧」）や操作（「顧客を登録」）を名前で探して実行する検索窓です。開いている間は、背面を操作できません（モーダル）。

ほかの部品と同じく、全部入りから読み込みます（元の jimble-ui とちがい、別の入口はありません）。

```tsx
import { Command, CommandPalette } from '@hidemikimura/jimble-ui-react'
```

- 開閉は `open` / `onOpenChange`（制御）か `defaultOpen`（非制御）で扱います。
- コマンドは子の `<Command>` で書きます（名前は中身の文字か `label`。`value`・`group`・`keywords`（読み）・`icon`・`shortcut`（表示だけ）・`href`・`disabled`・`onSelect`）。多い・動的なときは `commands`（配列）で渡します（子の `Command` の後に並びます）。
- 絞り込みは、全角・半角、大文字・小文字、ひらがな・カタカナを区別しません。名前の先頭に一致するものが先に並びます。
- ↑↓ で選び、Enter で実行、Esc で閉じます。フォーカスは入力欄のままです。IME の変換中の Enter・Esc・矢印では動きません。
- 選ぶと、その `Command` の `onSelect`、パレットの `onSelect(value, details)` の順に呼ばれ、閉じます（`details.item` は選んだコマンド。`details.preventDefault()` すると閉じず、移動もしません）。`href` があれば、閉じたあとそのページへ移動します。既定は `location.assign()` で、`onNavigate` を渡すとルーター（react-router の `navigate` など）で、アプリの中の移動にできます。
- `hotkey="mod+k"` を付けると、Ctrl+K（macOS は ⌘K）で開閉します。**既定では付きません**（ブラウザや支援技術のキーとぶつからないよう、使う側が決めます）。ほかの入力欄の中では反応しません。開くボタンにキーを表示するときは `formatHotkey('mod+k')` が使えます（macOS では `⌘K`、ほかでは `Ctrl+K`）。
- サーバーで探すときは `load` を使います（[Combobox](../combobox/) の `load` と同じ形。`loadDelay`・`loadMinLength`・`onLoadError`）。`load` を渡すと、子の `Command` と `commands` は使いません。
- 閉じた理由は `onClose(reason)` に渡ります（`escape` / `backdrop` / `select` / `hotkey` / 親が閉じた `api`）。閉じると、フォーカスは開く前の要素に戻ります（ページを移動するときは移動先に任せます）。

## 使い方

::example command-palette/basic

::example command-palette/load

## Do / Don't

::dos command-palette

## API

::api CommandPalette,Command
