---
title: Stack
group: 枠組み
description: 子の要素を、同じ間隔で縦（または横）に並べる
---

`Stack` は、子の要素を同じ間隔で並べます。フォームの項目、ボタンの並び、カードの中身など、余白をそろえたいところに使います。

間隔（`gap`）は、余白の基準 `--jimble-spacing`（既定 4px）の何倍かを数で指定します（`gap={2}`。小数も可）。既定は 4（16px）です。ページ全体の密度を `--jimble-spacing` で変えると、間隔も一緒に変わります。よく使うのは、2（8px・ボタンの並び）、4（16px・フォームの項目）、6（24px・まとまりの間）です。

並べるだけの箱（`<div>`）なので、意味（リスト・ランドマーク）は持ちません。中の文字の書体と色は、置いた場所のものを引き継ぎます。

## 使い方

::example stack/basic

::example stack/align

## 注意

- 向きは `direction`（既定 `vertical`）、並べる向きのそろえ方は `justify`（`between` で両端）、直角の方向のそろえ方は `align`（省略すると `stretch`）です。横に並べて収まらないときは `wrap` で折り返します。
- 間隔は `style` の `gap` で渡しています。`style` に `gap` を書くと、そちらが勝ちます。

## Do / Don't

::dos stack

## API

::api Stack
