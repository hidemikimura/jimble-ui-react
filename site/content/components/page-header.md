---
title: PageHeader
group: 枠組み
description: ページの見出し領域
---

`PageHeader` は、ページの先頭に置く見出し領域です。パンくず、見出し、説明、操作ボタンを並べます。

## 使い方

::example page-header/basic

## 注意

- 見出しは `heading` で書きます（文字のほか、任意の要素も渡せます）。見出しのレベルは `level` で指定します（既定は 1。`h1`〜`h6` で描画します）。ページ全体の見出し階層に合わせてください。
- パンくずは `breadcrumb`、右側の操作は `actions` に渡します。狭い画面では操作が折り返します。`description`・`breadcrumb`・`actions` は、渡したときだけ描画します。
- 見出しの下に置きたいもの（タブなど）は `children` に書きます。

## カスタマイズ

見出しの文字の太さは `--jimble-page-header-heading-weight` で変えます。内部の要素には、`classNames` でクラスを足せます（元の `::part()` の代わり。`breadcrumb`・`heading`・`description`・`actions`）。

## Do / Don't

::dos page-header

## API

::api PageHeader
