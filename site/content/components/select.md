---
title: Select
group: 入力
description: セレクト（選択肢から 1 つ選ぶ）
---

`Select` は、選択肢から 1 つ選ぶ入力です（WAI-ARIA の collapsible dropdown listbox パターン）。選択肢は `Option` で書きます（`options` にデータで渡すこともできます）。`name` を付けると、選ばれた値が普通のフォーム送信に乗ります。

値は、制御（`value` + `onValueChange`）でも非制御（`defaultValue`）でも扱えます。未選択は空文字です。フォームの reset では `defaultValue` に戻ります。一覧の開閉も、制御（`open` + `onOpenChange`）と非制御（`defaultOpen`）で扱えます。

## 使い方

::example select/basic

::example select/form

::example select/sizes

## 注意

- ラベル・ヒント（`hint`）・エラー（`error`）は [Field](../field/) の props で付けます。ボタンの名前は「ラベル + 現在の値」として読み上げられます。
- 未選択のときは `placeholder`（なければ「選択してください」）が表示されます。ネイティブの `<select>` と違い、最初の選択肢が自動で選ばれることはありません。未選択なら値は送信されません。
- `Option` は `Select` の直接の子（Fragment・配列は可）として書きます。`Option` の `value` を省略すると、表示している文字が値になります。
- 選択肢の絞り込みと複数選択は未対応です。どちらも [Combobox](../combobox/) でできます（`multiple`・`creatable`）。
- `className`・`style` は root に、ほかの props（`ref` を含む）はボタンに渡ります。

## キーボード操作

| キー               | 動作                                                                                     |
| ------------------ | ---------------------------------------------------------------------------------------- |
| Enter / Space / ↓  | （ボタンで）開いて、選択中（なければ最初）の選択肢へ                                     |
| ↑                  | （ボタンで）開いて最後の選択肢へ                                                         |
| 文字               | （閉じているとき）その文字で始まる選択肢に値が変わる。（開いているとき）その選択肢へ移動 |
| ↓ / ↑ / Home / End | 選択肢の移動（無効は飛ばす。端で止まる）                                                 |
| Enter / Space      | 選択して閉じる                                                                           |
| Esc                | 選択を変えずに閉じる                                                                     |
| Tab                | 選択を変えずに閉じて、次の要素へ進む                                                     |

文字による選択は、IME の変換中は行いません。

## カスタマイズ

内部の要素には `classNames` でクラスを足せます（`base`・`button`・`value`・`listbox`・`option`）。状態は root の `data-open`・`data-disabled`・`data-invalid`、選択肢の `data-selected` で選べます。CSS 変数は `--jimble-input-*`（ボタン。Input と共通）と `--jimble-select-radius`（一覧の角丸）です。

## Do / Don't

::dos select

## API

::api Select,Option
