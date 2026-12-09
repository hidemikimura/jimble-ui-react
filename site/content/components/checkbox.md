---
title: Checkbox
group: 入力
description: チェックボックス
---

`Checkbox` はチェックボックスです。ネイティブの `<input type="checkbox">` を使います。ラベルは `children` に書きます。ラベルのクリックでも切り替わります。

## 使い方

::example checkbox/basic

::example checkbox/indeterminate

## 注意

- 状態は、制御（`checked` + `onChange`）でも非制御（`defaultChecked`）でも扱えます。`defaultChecked` はフォームの reset の戻り先です。
- `onChange` は**ネイティブのイベントではなく、新しい状態**を第 1 引数に受け取ります（`(checked, event) => …`）。
- チェック時だけ `value`（既定は `on`）が `name` で送信されます。
- `indeterminate` は表示だけで、ユーザーが操作すると解除されます（prop が変わると、また反映されます）。
- ラベルを置かない場合は `aria-label` が必要です。
- `className` は root の `<label>` に、ほかの props（`ref` を含む）はネイティブの `<input>` に渡ります。
- 内部の要素には `classNames`（`base`・`control`・`label`）でクラスを足せます。状態は root の `data-checked`・`data-indeterminate`・`data-disabled`・`data-invalid` で選べます。

## キーボード操作

| キー  | 動作               |
| ----- | ------------------ |
| Space | チェックの切り替え |

## Do / Don't

::dos checkbox

## API

::api Checkbox
