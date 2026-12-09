---
title: Input
group: 入力
description: 1 行のテキスト入力
---

`Input` は 1 行のテキスト入力です。ネイティブの `<input>` を枠で包んだもので、`name` を付けると普通のフォーム送信に乗ります。ラベル・ヒント（`hint`）・エラー（`error`）は [Field](../field/) の props で付けます（`<Field label="…" hint="…">` で包みます）。検証の仕組みは [Field](../field/) を参照してください。

値は、制御（`value` + `onChange`）でも非制御（`defaultValue`）でも扱えます。`onChange` はネイティブのイベントを受けます。値だけ欲しいときは `onValueChange(value, event)` を使います。

## 使い方

::example input/basic

::example input/types

::example input/affix

::example input/sizes

::example input/states

::example input/form

## 注意

- `size` は**ネイティブの `size`（文字数の幅）ではなく** sm / md / lg の大きさです。幅は `--jimble-input-width` で指定します。
- `type` は text・email・password・search・tel・url・number だけです。日付は [DateInput](../date-input/) を使います。
- 枠の色は、入力欄の識別に必要な 3:1 のコントラスト（WCAG 1.4.11）を確保するため、ボタンやカードより濃くしています。
- プレースホルダーは説明の代わりにしないでください。ラベルは必ず付けてください（`Field`、`<label htmlFor>`、`aria-label`）。
- `className`・`style` は枠（root）に、ほかの props（`ref` を含む）は内部の `<input>` に渡ります。
- フォームの reset では `defaultValue` に戻ります。

## キーボード操作

ネイティブの `<input>` に従います。Enter はフォームの暗黙の送信になります（IME の変換を確定する Enter では送信しません）。

## カスタマイズ

::example input/customize

内部の要素には `classNames` でクラスを足せます（元の `::part()` の代わり。`base`・`input`・`prefix`・`suffix`）。状態は root の `data-invalid`・`data-touched`・`data-disabled`・`data-readonly` で選べます（元の `:state()` の代わり）。

## Do / Don't

::dos input

## API

::api Input
