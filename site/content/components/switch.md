---
title: Switch
group: 入力
description: オン/オフのスイッチ
---

`Switch` は、押してすぐに反映される設定のオン/オフに使います。ネイティブの `<input type="checkbox" role="switch">` を使い、オンのときだけ `value`（既定は `on`）が `name` で送信されます。フォームで「送信して確定する」項目には [Checkbox](../checkbox/) が向いています。

## 使い方

::example switch/basic

## 注意

- 状態は、制御（`checked` + `onChange`）でも非制御（`defaultChecked`）でも扱えます。`onChange` は新しい状態を第 1 引数に受け取ります（`(checked, event) => …`）。
- ラベルを置かない場合は `aria-label` が必要です。
- `className` は root の `<label>` に、ほかの props（`ref` を含む）はネイティブの `<input>` に渡ります。
- 内部の要素には `classNames`（`base`・`control`・`track`・`thumb`・`label`）でクラスを足せます。状態は root の `data-checked`・`data-disabled`・`data-invalid` で選べます。つまみの色は `--jimble-switch-thumb-bg`・`--jimble-switch-thumb-ring` で変えられます。

## キーボード操作

| キー  | 動作                |
| ----- | ------------------- |
| Space | オン/オフの切り替え |

## Do / Don't

::dos switch

## API

::api Switch
