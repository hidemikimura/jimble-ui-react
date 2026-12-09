---
title: CodeEditor
group: 入力
description: コード・テンプレートの編集（変数のチップと補完、HTML・JSON の色分け）
---

`CodeEditor` は、メールの文面や HTML・JSON のテンプレートを編集する欄です。`{{customer_name}}` のような**変数**を、名前のチップ（例: 「顧客名」）で表示し、`{{` を入力すると変数の候補を出します。`name` を付けると普通のフォーム送信に乗り、値は `{{customer_name}} 様` のような文字列のまま送信されます。中身は [CodeMirror 6](https://codemirror.net/) です。

## 読み込み

CodeMirror を含むので大きく、**全部入りの入口（`@hidemikimura/jimble-ui-react`）には含まれません**。使うところで、別の入口 `@hidemikimura/jimble-ui-react/code-editor` から読み込みます（使わないアプリに CodeMirror が入らないように）。

```tsx
import { Field } from '@hidemikimura/jimble-ui-react' // ほかの部品
import { CodeEditor } from '@hidemikimura/jimble-ui-react/code-editor'
```

HTML・JSON の色分けは、その言語を使うときに自動で読み込まれます。

## 使い方

::example code-editor/variables

::example code-editor/html

::example code-editor/json

値は、制御（`value` + `onValueChange`）でも非制御（`defaultValue`）でも扱えます。外から `value` を変えても、文書と違うときだけ反映するので、入力中のカーソルは飛びません（外からの変更は、元に戻す（Ctrl+Z）の履歴に入りません）。

## 変数

- 変数は `variables` に、`{ name, label, description }` の配列で渡します。`name` は文書に書く名前（英数字・`_`・`.`・`-`）、`label` はチップと候補に出す名前（省略すると `name`）、`description` は候補に添える説明です。
- 文書の中の `{{name}}`（区切りの内側の空白も可）を、チップで表示します。チップは 1 文字のように扱われ、カーソルが中に入らず、Backspace 1 回で変数ごと消えます。`variables` に無い名前は、名前のまま、波線付きのチップで表示します（`classNames.unknown` / `[data-part='unknown']`）。
- `{{` を入力すると候補が出ます。続けて入力すると、名前・ラベルのどちらでも絞り込めます（全角・半角、ひらがな・カタカナの違いは無視）。どこでも **Ctrl+Space** で候補を開けます。
- ボタンやメニューから挿入するときは、`ref` で受け取った `CodeEditorHandle` の `insertVariable(name)` を呼びます。カーソルの位置（選択中なら、その範囲を置き換えて）に挿入し、エディタにフォーカスを戻します。`ref` では、ほかに `focus()` と CodeMirror の `view`（`EditorView`）も使えます。
- 区切り記号は `variablePrefix` / `variableSuffix` で変えられます（例: `${` と `}`）。

## 注意

- `language` は `text`（既定。本文の字体）・`html`・`json`（等幅の字体）です。色分けだけで、文法の検査はしません。
- 高さは `rows`（最小の行数、既定 6）で決まり、内容に合わせて `--jimble-code-editor-max-height`（既定 20rem）まで伸び、超えるとスクロールします。長い行は折り返します。`lineNumbers` で行番号を出せます。
- **Tab はインデントに使いません**（キーボードの利用者が、エディタから抜けられるように）。Tab で次の項目へ移ります。
- `onValueChange` は、利用者の編集と `insertVariable()` で呼ばれます。`value` を変えたときは呼ばれません。`onCommit` は、値を変えてフォーカスが外れたときに呼ばれます。
- `readOnly` はフォーカス・選択・コピーができ、編集はできません（送信はされます）。`disabled` は操作できず、送信されません。
- スクリーンリーダーには、編集領域が「複数行のテキストボックス」として、[Field](../field/) のラベル・ヒント・エラーとともに伝わります。チップはラベルの文字（「顧客名」）で読まれます。

## キーボード操作

| キー                                | 動作                                                   |
| ----------------------------------- | ------------------------------------------------------ |
| `{{`                                | 変数の候補を開く                                       |
| Ctrl+Space                          | 変数の候補を開く（どこでも）                           |
| ↑ / ↓                               | （候補が開いているとき）候補を選ぶ                     |
| Enter                               | （候補が開いているとき）変数を挿入する。それ以外は改行 |
| Esc                                 | 候補を閉じる                                           |
| Tab / Shift+Tab                     | 次・前の項目へ移る                                     |
| Ctrl+Z / Ctrl+Shift+Z（macOS は ⌘） | 元に戻す・やり直す                                     |

## カスタマイズ

内部の要素には `classNames` でクラスを足せます（`base`・`editor`・`variable`・`unknown`。元の `::part()` の代わり）。チップの色は `--jimble-code-editor-variable-bg` / `-fg` / `-radius`、字体は `--jimble-code-editor-font-family`、枠は入力欄と同じ `--jimble-input-*` で変えられます。

## Do / Don't

::dos code-editor

## API

::api CodeEditor
