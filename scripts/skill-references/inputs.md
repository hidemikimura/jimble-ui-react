# 選択・木・日付・色・ファイル・コードエディタ

セレクト・コンボボックス・左右分割の選択・木・日付・色・ファイル添付・コードエディタの使い方。ラベル・ヒント・エラー・必須は、どれも `Field` で付ける。どれも `name` を付ければ `FormData` に乗り、フォームの reset で `defaultValue` に戻る。

## Select

- 選択肢は直接の子の `Option`（`value`・`disabled`。`value` を省くと表示の文字が値）か、`options`（`{ value, label, disabled? }[]`）。
- 値は文字列、未選択は空文字。**ネイティブと違い、最初の選択肢は自動で選ばれない**（`placeholder`、なければ「選択してください」）。未選択なら値は送信されない。
- 絞り込み・複数選択は無い → `Combobox`。目安: 選択肢が 10 個ほどまでなら Select、多くて探すなら Combobox、自由な文字なら `Input`。

## Combobox

- 選択肢は子の `ComboboxOption`（`value`・`keywords`（読み: `"とうきょう tokyo"`）・`group`・`disabled`）、`Option`、または `items`（`ComboboxItem`: `{ value, label, keywords?, disabled?, group? }`）。
- **既定では自由入力は値にならない**（離れると選択中の表示に戻る）。`onValueChange` は選択が変わったときだけで、文字の入力では呼ばれない。入力の変化は `onSearch(query)`。
- 一致は全角・半角、大文字・小文字、ひらがな・カタカナ、空白を区別しない。`match`（`contains` 既定 / `starts-with`）、独自なら `filter={(query, item) => boolean}`。`clearable` で解除ボタン。
- **`load`**: `(query, signal) => ComboboxItem[] | Promise<ComboboxItem[]>`。サーバーへの問い合わせもブラウザ内の検索も同じ書き方。`fetch` に `signal` を渡す（古い検索は中止・破棄される）。返した項目がそのまま表示される（部品は絞り込まない）。`loadDelay`（既定 250ms）・`loadMinLength`（既定 0）・`onLoadError`。**初期値の表示名は値だけでは分からない**ので、`items={[{ value, label }]}` で補う。
- **`multiple`**: 値は文字列の配列（`defaultValue={['tokyo', 'osaka']}`、`onValueChange` は新しい配列）。チップ表示、同じ `name` で複数送信（`FormData.getAll`）。`maxItems` で上限、`reorderable` でチップの並べ替え（Alt+←→・ドラッグ・「前へ / 後ろへ」。`onReorder(values)`）。
- **`creatable`**: 一致が無いとき「「○○」を追加」が出る。`onCreate(item)` が呼ばれる。作り方を決めるなら `create={(text) => 項目 | Promise<項目 | null>}`（`null` で追加しない）。`multiple` と組むとタグ入力。追加した項目は部品の中に覚えられるだけで、保存はアプリの仕事。
- `group` で見出し付きにまとまる。グループ名でも絞り込むなら `searchGroup`。

## DualListbox

- 左に未選択、右に選択済みを並べ、「追加」「削除」で移す。項目は **`options`**（`{ value, label, keywords?, disabled?, group? }[]`。子の Option は使わない）。
- 値は追加した順の文字列の配列（`value` / `defaultValue` / `onValueChange`）。同じ `name` で複数送信。`required` は 1 件以上。
- `availableLabel` / `selectedLabel`・`moveAll`・`maxItems`・`match`・`searchGroup`。`reorderable` で右の一覧を並べ替え（ドラッグ・Alt+↑↓・「上へ」「下へ」。`onReorder`）。絞り込み中は並べ替えられない。
- サーバーの項目は、アプリで取得して `options` に渡す。項目が少なければ `Select` か `Combobox multiple`。

## Tree

- データの階層（カテゴリ・部署・フォルダ）を開閉して見て選ぶ。**ページの移動には使わない**（`SidebarNav` の `NavGroup`）。
- 項目は `TreeItem`（`label` 必須・`value`（省くと `label`）・`icon`・`end`・`disabled`・`lazy`・`defaultExpanded`）。子の項目はそのまま入れ子に書く。`value` は木の中で一意にする。
- `selection`: `none`（既定）・`single`・`multiple`（チェックボックス。親を付けると子孫がすべて付き、一部なら親は「一部」）。**値は `single` でも配列**（`value` / `defaultValue` / `onValueChange`）。`checkedValues="leaves"` で子の無い項目だけを値にする。
- 開閉は `expanded` / `defaultExpanded` / `onExpandedChange`、`onExpand(value)` / `onCollapse(value)`。
- **子を後から読み込む**: 項目に `lazy`。開くと `Tree` の `onExpand(value)` が呼ばれるので、取得した子をアプリの state に入れて `TreeItem` の子として描く。子が無いと分かったら `lazy` を外す。
- 名前は `Field` の `label` か `aria-label`。`required` は 1 つ以上。

## DateInput

- 日付・日時・期間（`<input type="date">` の代わり。`Input` に `type="date"` を使わない）。**値は文字列で、`Date` を渡さない**（`new Date(...)` の結果も渡さない）。
  - 既定 `YYYY-MM-DD` / `time` で `YYYY-MM-DDTHH:mm` / `range` で `開始/終了`（`2026-09-01/2026-09-10`）/ `range time` で両方。
- 期間は開始と終了がそろうまで空文字。1 つの `name` で `開始/終了` の文字列が送られる。**開始と終了に分けるには `splitDateRange(value)`**（`{ start, end }`）。
- `onValueChange` は変わるたび、`onValueCommit` は確定したとき（blur・Enter・カレンダーで選ぶ・クリア。期間は終了まで選んだとき）。
- `min` / `max`・`firstDayOfWeek`（0 = 日、1 = 月）・`months`（最大 3）・`minuteStep`。`pickerOnly` で手入力不可（このときだけ入力欄のクリックで開く）。時刻ありはカレンダーが開いたままで「完了」か Esc で閉じる。
- 秒・タイムゾーン・12 時間表記・和暦・特定の日の無効化は未対応。時差の変換はアプリで行う。

## ColorInput

- 値は小文字の `#rrggbb`。形式が不正な入力の間は空文字。`onValueChange`（操作ごと）/ `onValueCommit`（確定）。
- 候補の色は `presets`（空白・カンマ区切りの文字列か配列）。透明度も選ぶなら `alpha`（透けた色は `#rrggbbaa`、不透明は `#rrggbb`）。
- oklch などは未対応。コントラストの検査はしない。

## FileInput

- ドロップエリア + 「ファイルを選択」ボタン + 一覧。`multiple`・`accept=".pdf,image/*"`・`maxSize`（バイト）・`maxFiles`・`preview`（画像のサムネイル）。
- 合わないファイルは追加されず、理由つきで一覧に出る。`onReject({ file, reason })`（`reason`: `type` / `size` / `count` / `folder`）。
- 非制御（既定）か、制御（`files` + `onFilesChange(files)`）。プログラムから操作するなら `actionsRef`（`addFiles`・`removeFile`・`clear`・`files`）。
- `multiple` ならフォルダーのドロップで中のファイルを追加し、ファイル名は相対パス（`docs/a.pdf`）。サーバーで保存に使うなら `/`・`..` を取り除く。
- **`upload`**（型 `FileUploader`: `(file, { onProgress, signal, path }) => Promise<id>`）を渡すと、追加したファイルを自動で送る（進捗・中止・再試行つき）。フォームには**返した ID が送られ、ファイルそのものは送られない**。アップロード中・失敗のファイルがあると、フォームの検証が通らない。`onUploadStart` / `onUploadComplete` / `onUploadError`。
- 中身の検証はブラウザの `accept` と `File.type` だけ。**サーバー側でも必ず検証する。**

## CodeEditor

- **別の入口**: `import { CodeEditor } from '@hidemikimura/jimble-ui-react/code-editor'`（CodeMirror 6 を含むので、全部入りに無い）。
- `language`（`text` 既定 / `html` / `json`。色分けだけで文法の検査はしない）・`rows`（最小の行数、既定 6）・`lineNumbers`・`placeholder`・`readOnly`。
- 変数は `variables`（`{ name, label, description }[]`）。文書の `{{name}}` をラベルのチップで見せ、`{{` か Ctrl+Space で候補が出る。区切りは `variablePrefix` / `variableSuffix`。値は `{{name}}` を含む文字列のまま送信される。
- ボタン・メニューから入れるなら、`ref` で受けた `CodeEditorHandle` の `insertVariable(name)`（ほかに `focus()`、`view`）。
- `onValueChange` は利用者の編集と `insertVariable()` で呼ばれ、`value` を変えたときは呼ばれない。`onCommit` は変更してフォーカスが外れたとき。
- Tab はインデントに使わない（次の項目へ移る）。

### セレクト

{{example:select/basic}}

### コンボボックス（入力から候補を取得する）

{{example:combobox/load}}

### コンボボックス（複数選択）

{{example:combobox/multiple}}

### コンボボックス（一覧にない値の追加）

{{example:combobox/creatable}}

### 木（チェックボックスで複数を選び、フォームで送る）

{{example:tree/multiple}}

### 日付入力（期間）

{{example:date-input/range}}

### ファイル添付（サーバーへのアップロード）

{{example:file-input/upload}}

### コードエディタ（変数の挿入と補完）

{{example:code-editor/variables}}
