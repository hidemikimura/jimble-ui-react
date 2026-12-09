---
title: Skeleton
group: 表示
description: 読み込み中に、あとから出る内容と同じ形の仮の面を出す
---

`Skeleton` は、読み込み中に、あとから出る内容と同じ形の面を出し、内容が出たときに画面がずれないようにします。

- `variant`: `text`（文字の行。既定。`lines` で行の数、2 行以上なら最後の行は短い）・`rect`（四角）・`circle`（丸）。
- 大きさは `--jimble-skeleton-width` / `--jimble-skeleton-height` で変えます（`style` か自分の CSS で渡します）。
- **読み上げには出ません**（`aria-hidden="true"` の飾り）。読み込み中であることは、包む要素に `aria-busy="true"` を付け、[Spinner](../spinner/) などで伝えます。
- 「視差効果を減らす」設定では、点滅しません。

## 使い方

::example skeleton/basic

::example skeleton/table

## Do / Don't

::dos skeleton

## API

::api Skeleton
