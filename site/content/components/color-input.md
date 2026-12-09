---
title: ColorInput
group: 入力
description: 色選択（16進数の入力とスライダー、候補の色）
---

`ColorInput` は、色の入力です。`#rrggbb` を入力するか、色見本のボタンで開くポップアップで、色相・彩度・明度のスライダー、または候補の色から選びます。値は小文字の `#rrggbb`（例: `#4f46e5`）で、`name` を付けると普通のフォーム送信に乗ります。

値は、制御（`value` + `onValueChange`）でも非制御（`defaultValue`）でも扱えます。`onValueChange` は入力・スライダーの操作ごとに、`onValueCommit` は確定したとき（blur・Enter・スライダーを離す・候補の選択・クリア）に、値そのものを受け取ります。

## 使い方

::example color-input/basic

::example color-input/presets

::example color-input/alpha

::example color-input/form

## 注意

- 入力は `#4F46E5`・`4f46e5`・`#46e`（3 桁）・全角でも受け付け、確定（blur・Enter）で `#4f46e5` の形に整えます。形式が不正な入力の間、値は空文字です。
- ネイティブの `<input type="color">` と違い、OS の色選択ではなく、ブラウザによらず同じ見た目です。
- 色見本は色だけを表すので、色を読み上げる代わりに、入力欄の 16 進数の値が名前の一部として伝わります。色だけに意味を持たせず、ラベルや文字でも区別できるようにしてください。
- 候補の色は `presets`（空白・カンマ区切りの文字列、または配列）で差し替えられます。
- `alpha` を付けると、不透明度のスライダーが加わり、透明度も選べます。値は、透けた色なら `#rrggbbaa`（例: `#4f46e580`）、不透明なら `#rrggbb` です。入力は `#rgba`（4 桁）・`#rrggbbaa`（8 桁）も受け付けます。色見本は、透けた色が分かるよう、市松模様の上に描きます。
- ラベル・ヒント・必須は [Field](../field/) の props で付けます。Field の中では、触れた後に必須・形式の検証メッセージが出ます。フォームの reset では `defaultValue` に戻ります。
- ポップアップの開閉は、制御（`open` + `onOpenChange`）でも非制御（`defaultOpen`）でも扱えます。
- `className`・`style` は root に、ほかの props（`ref` を含む）は内部のテキスト欄に渡ります。
- oklch など他の色空間は未対応です。
- 文字色と背景色の組み合わせのコントラストは、この部品では検査しません。

## キーボード操作

| キー（入力欄） | 動作                                       |
| -------------- | ------------------------------------------ |
| ↓              | ポップアップを開く                         |
| Enter          | 入力を確定する（フォームがあれば送信する） |

| キー（ポップアップ） | 動作                                       |
| -------------------- | ------------------------------------------ |
| Tab / Shift+Tab      | スライダー、候補の色、クリアの順に移動     |
| ← / → など           | スライダーの値を変える（ネイティブの操作） |
| Enter / Space        | （候補の色で）その色を選ぶ                 |
| Esc                  | 閉じて、入力欄に戻る                       |

## カスタマイズ

内部の要素には `classNames` でクラスを足せます（`base`・`input`・`swatch`・`popup`・`slider`・`presets`・`preset`。元の `::part()` の代わり）。状態は root の `data-open`・`data-invalid`・`data-disabled`・`data-readonly` で選べます。CSS 変数は `--jimble-input-radius`・`--jimble-input-height`・`--jimble-input-width`・`--jimble-color-input-popup-radius` です。

## Do / Don't

::dos color-input

## API

::api ColorInput
