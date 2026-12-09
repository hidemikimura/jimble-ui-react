---
title: DropdownMenu
group: オーバーレイ
description: ドロップダウンメニュー
---

`DropdownMenu` は、ボタンから開くメニューです（WAI-ARIA の menu button パターン）。トリガーは `trigger` に要素（`Button` など）を 1 つ渡し、項目は子の `MenuItem` で書きます。区切り線は `MenuSeparator` です。

メニューはトップレイヤーに表示され（Popover API）、親の `overflow: hidden` や `z-index` に影響されません。位置は CSS Anchor Positioning で決まり、画面の端では反転します。

## 使い方

::example dropdown-menu/basic

::example dropdown-menu/link

::example dropdown-menu/placement

::example dropdown-menu/submenu

## 注意

- 項目が選ばれると、その項目の `onSelect`、メニューの `onSelect(value, event)` の順に呼ばれ、メニューが閉じてフォーカスはトリガーに戻ります。`event.preventDefault()` すると閉じません。`event.item` は選ばれた項目の要素です。
- 開閉は `open` / `onOpenChange`（制御）か `defaultOpen`（非制御）で扱えます。閉じた理由は `onClose(reason)` に渡ります（`escape` / `action` / `tab` / 外側のクリックの `outside` / トリガーの押し直しの `trigger` / 親が閉じた `api`）。
- `href` を付けた項目は `<a role="menuitem">` で描画され、選ばれると遷移します（`target="_blank"` なら `rel="noopener"` が付きます）。
- メニューの名前は `label`、なければトリガーの文字です（`aria-labelledby`）。
- **サブメニュー**: `MenuItem` の `submenu` に `MenuItem` / `MenuSeparator` を渡します。その項目は右に矢印が付き、→ / Enter / Space・クリック・マウスを重ねると、右にサブメニューが開きます（右に収まらなければ左）。サブメニューの中で、さらに入れ子にできます。
- サブメニューの項目を選んでも、`DropdownMenu` の `onSelect` が呼ばれます（`event.item` は選んだ項目）。サブメニューを開く項目そのものでは、`onSelect` は呼ばれません（`value`・`href` も使いません）。
- チェック付き項目は未対応です。
- `trigger` の要素には `aria-haspopup` / `aria-expanded` / `aria-controls` と `id` が足されます。`Button` は内部のネイティブの `<button>` に渡します。自作の部品をトリガーにする場合は、これらの props を DOM の要素まで渡してください。

## キーボード操作

| キー              | 動作                                                                               |
| ----------------- | ---------------------------------------------------------------------------------- |
| Enter / Space / ↓ | （トリガーで）開いて最初の項目へ                                                   |
| ↑                 | （トリガーで）開いて最後の項目へ                                                   |
| ↓ / ↑             | 次 / 前の項目へ（無効な項目は飛ばす。端は循環）                                    |
| Home / End        | 最初 / 最後の項目へ                                                                |
| 文字              | その文字で始まる項目へ（IME の変換中は無効）                                       |
| Enter / Space     | 項目を実行（サブメニューのある項目では、開く）                                     |
| →                 | サブメニューを開いて、最初の項目へ                                                 |
| ←                 | サブメニューを閉じて、親の項目に戻る                                               |
| Esc               | 閉じてトリガーに戻る（サブメニューの中では、そのサブメニューだけを閉じて親に戻る） |
| Tab               | 閉じて、トリガーの次の要素へ進む                                                   |

## カスタマイズ

内部の要素には `classNames` でクラスを足せます（`DropdownMenu` は `base` / `anchor` / `menu` / `item`、`MenuItem` は `prefix` / `label` / `submenu`）。状態は data 属性で CSS から選べます（`DropdownMenu` の root の `data-open` / `data-placement`、`MenuItem` の `data-disabled` / `data-variant` / `data-submenu-open`）。

## Do / Don't

::dos dropdown-menu

## API

::api DropdownMenu,MenuItem,MenuSeparator
