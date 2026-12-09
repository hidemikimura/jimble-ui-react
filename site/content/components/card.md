---
title: Card
group: 表示
description: 関連する情報をまとめる面
---

`Card` は関連する情報をまとめる面です。ヘッダー（`header`）とフッター（`footer`）は、渡したときだけ表示されます。本文は `children` です。

## 使い方

::example card/basic

::example card/header-footer

::example card/sticky-footer

## 注意

- `stickyFooter` を付けると、スクロールしてもフッターが、スクロールする親（またはウィンドウ）の下端に貼り付きます。長いフォームで、保存のボタンを見せ続けるときに使います。`stickyHeader` はヘッダーを上端に貼り付けます。
- 貼り付いている間は、root に `data-stuck-footer` / `data-stuck-header` が付き、境界に影が出ます。カード全体が見えているときの見た目は、付けないときと同じです。

### アクセシビリティ

カードには暗黙のロールを付けていません。見出しを含める場合は、ページの見出し階層に合わせて `h2` などを `header` に渡してください。

## カスタマイズ

| CSS 変数                       | 既定値                       | 説明                                               |
| ------------------------------ | ---------------------------- | -------------------------------------------------- |
| `--jimble-card-radius`         | `--jimble-radius-card`       | 角丸                                               |
| `--jimble-card-padding`        | `1rem`                       | 各領域の内側の余白                                 |
| `--jimble-card-shadow`         | `--jimble-shadow-sm`         | 影                                                 |
| `--jimble-card-sticky-offset`  | `0`                          | 貼り付くときの、スクロールする親の端からの距離     |
| `--jimble-card-sticky-bg`      | `--jimble-color-surface`     | 貼り付くヘッダー・フッターの背景                   |
| `--jimble-card-sticky-shadow`  | 弱い影                       | 貼り付いている間の、境界の影                       |

内部の要素には、`classNames` でクラスを足せます（元の `::part()` の代わり。`header`・`body`・`footer`）。

## Do / Don't

::dos card

## API

::api Card
