---
title: Textarea
group: 入力
description: 複数行のテキスト入力
---

`Textarea` は複数行のテキスト入力です。ネイティブの `<textarea>` を枠で包んだもので、Enter は改行です（フォームは送信されません）。`label`・`hint`（補足の説明）・`error`（エラー）は、部品ではなく [Field](../field/) の props です。`<Field label="…" hint="…">` で包んでください（下の例）。

値は、制御（`value` + `onChange`）でも非制御（`defaultValue`）でも扱えます。値だけ欲しいときは `onValueChange(value, event)` を使います。

## 使い方

::example textarea/basic

`autosize` は、ブラウザが `field-sizing: content` に対応していればそれを使い、非対応の場合は JavaScript で高さを合わせます。`rows`（既定 3）は、`autosize` のときは最小の行数になります。

## 注意

- `className`・`style` は枠（root）に、ほかの props（`ref` を含む）は内部の `<textarea>` に渡ります。
- CSS 変数は Input と共通の `--jimble-input-*` です。内部の要素には `classNames`（`base`・`input`）でクラスを足せます。状態は root の `data-invalid`・`data-touched`・`data-disabled`・`data-readonly`・`data-autosize` で選べます。

## Do / Don't

::dos textarea

## API

::api Textarea
