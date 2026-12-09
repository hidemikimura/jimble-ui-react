---
title: Grid
group: 枠組み
description: 子の要素を、同じ間隔の格子に並べる
---

`Grid` は、子の要素を格子に並べます。数字のカード、カードの一覧、2 列のフォームなどに使います。

- `minColumnWidth` を付けると、その幅を下回らない範囲で、入るだけの列に並べます。画面の幅に合わせて列の数が変わり、狭い画面では 1 列になります。
- `columns` で列の数を決めます（既定 1）。`minColumnWidth` があれば、そちらを優先します。
- 間隔（`gap`）は [Stack](../stack/) と同じく、`--jimble-spacing`（既定 4px）の何倍かを数で指定します。

## 使い方

::example grid/basic

::example grid/columns

## 注意

- `minColumnWidth` に使えるのは、`12rem`・`240px`・`20ch`・`30%` のような長さだけです（`calc()` や `var()` は受け付けず、`columns` の指定になります）。
- 列の指定と間隔は `style` で渡しています。`style` に `gridTemplateColumns` や `gap` を書くと、そちらが勝ちます。

## Do / Don't

::dos grid

## API

::api Grid
