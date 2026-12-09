<!-- 生成物: scripts/gen-skill.ts が作る。直接編集しない。 -->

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

```tsx
import { Field, Option, Select, Stack } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Stack gap={4}>
      <Field label="プラン" hint="あとから変更できます">
        <Select name="plan" placeholder="プランを選択">
          <Option value="free">無料</Option>
          <Option value="pro">Pro</Option>
          <Option value="biz" disabled>
            Business（準備中）
          </Option>
          <Option value="ent">Enterprise</Option>
        </Select>
      </Field>
      <Field label="都道府県" required>
        <Select name="pref" defaultValue="tokyo">
          <Option value="hokkaido">北海道</Option>
          <Option value="tokyo">東京都</Option>
          <Option value="osaka">大阪府</Option>
          <Option value="fukuoka">福岡県</Option>
        </Select>
      </Field>
    </Stack>
  )
}
```

### コンボボックス（入力から候補を取得する）

```tsx
import { Combobox, Field, type ComboboxItem } from '@hidemikimura/jimble-ui-react'

const USERS = [
  { value: '1', label: '佐藤 花子', yomi: 'さとう はなこ' },
  { value: '2', label: '鈴木 一郎', yomi: 'すずき いちろう' },
  { value: '3', label: '高橋 健', yomi: 'たかはし けん' },
  { value: '4', label: '田中 美咲', yomi: 'たなか みさき' },
  { value: '5', label: '佐々木 拓也', yomi: 'ささき たくや' },
]

// 実際のアプリでは、ここでサーバーに問い合わせる。signal を渡すと、古い検索は中止される。
//   const res = await fetch(`/api/users?q=${encodeURIComponent(query)}`, { signal })
//   return (await res.json()).map((u) => ({ value: String(u.id), label: u.name }))
// 関数はコンポーネントの外に置く（描画のたびに作り直さない）
async function loadUsers(query: string, signal: AbortSignal): Promise<ComboboxItem[]> {
  await new Promise((resolve) => setTimeout(resolve, 400)) // 通信の待ち時間の代わり
  if (signal.aborted) return []
  const q = query.trim()
  return USERS.filter((u) => u.label.includes(q) || u.yomi.includes(q)).map(({ value, label }) => ({ value, label }))
}

export default function Example() {
  return (
    <Field label="担当者" hint="名前や読みの一部を入力してください（例: さ）">
      <Combobox name="owner" placeholder="名前を検索" clearable load={loadUsers} />
    </Field>
  )
}
```

### コンボボックス（複数選択）

```tsx
import { useState } from 'react'
import { Button, Combobox, ComboboxOption, Field, Stack } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  const [result, setResult] = useState('')
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        setResult(JSON.stringify(new FormData(e.currentTarget).getAll('pref')))
      }}
      onReset={() => setResult('')}
    >
      <Stack gap={4}>
        <Field
          label="対応エリア"
          hint="選ぶと × 付きで並びます。空の入力で Backspace を押すと最後の項目を外せます"
          required
        >
          <Combobox name="pref" multiple defaultValue={['tokyo', 'osaka']} placeholder="都道府県を選択">
            <ComboboxOption value="hokkaido" keywords="ほっかいどう">
              北海道
            </ComboboxOption>
            <ComboboxOption value="tokyo" keywords="とうきょう tokyo">
              東京都
            </ComboboxOption>
            <ComboboxOption value="kyoto" keywords="きょうと kyoto">
              京都府
            </ComboboxOption>
            <ComboboxOption value="osaka" keywords="おおさか osaka">
              大阪府
            </ComboboxOption>
            <ComboboxOption value="fukuoka" keywords="ふくおか fukuoka">
              福岡県
            </ComboboxOption>
          </Combobox>
        </Field>
        <Stack direction="horizontal" gap={2}>
          <Button type="submit" variant="primary">
            送信
          </Button>
          <Button type="reset">リセット</Button>
        </Stack>
        <output aria-live="polite">{result}</output>
      </Stack>
    </form>
  )
}
```

### コンボボックス（一覧にない値の追加）

```tsx
import { Combobox, ComboboxOption, Field, Stack, type ComboboxItem } from '@hidemikimura/jimble-ui-react'

// create を指定すると、追加する項目の作り方を決められる（サーバーへの登録など）。null を返すと追加しない。
async function createClient(text: string): Promise<ComboboxItem | null> {
  await new Promise((resolve) => setTimeout(resolve, 300)) // 登録 API の代わり
  return { value: `new-${text}`, label: text }
}

export default function Example() {
  return (
    <Stack gap={4}>
      <Field label="タグ" hint="一覧にない語を入力すると「追加」が出ます">
        <Combobox name="tags" multiple creatable defaultValue={['design']} placeholder="タグを入力">
          <ComboboxOption value="design">デザイン</ComboboxOption>
          <ComboboxOption value="bug">バグ</ComboboxOption>
          <ComboboxOption value="docs">ドキュメント</ComboboxOption>
        </Combobox>
      </Field>
      <Field label="取引先" hint="なければその場で登録（この例では待ち時間を模擬）">
        <Combobox name="client" creatable create={createClient}>
          <ComboboxOption value="c1">株式会社サンプル</ComboboxOption>
          <ComboboxOption value="c2">有限会社テスト</ComboboxOption>
        </Combobox>
      </Field>
    </Stack>
  )
}
```

### 木（チェックボックスで複数を選び、フォームで送る）

```tsx
import { useState } from 'react'
import { Button, Field, Stack, Tree, TreeItem } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  const [result, setResult] = useState('')
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        setResult(JSON.stringify(new FormData(e.currentTarget).getAll('category')))
      }}
      onReset={() => setResult('')}
    >
      <Stack gap={3}>
        <Field label="表示するカテゴリ" hint="親を付けると、中のカテゴリがすべて付きます" required>
          <Tree name="category" selection="multiple" checkedValues="leaves" defaultValue={['veg']}>
            <TreeItem label="食品" value="food" defaultExpanded>
              <TreeItem label="野菜" value="veg" />
              <TreeItem label="果物" value="fruit">
                <TreeItem label="りんご" value="apple" />
                <TreeItem label="みかん" value="orange" />
              </TreeItem>
            </TreeItem>
            <TreeItem label="家電" value="appliance" />
          </Tree>
        </Field>
        <Stack direction="horizontal" gap={2}>
          <Button type="submit" variant="primary">
            送信
          </Button>
          <Button type="reset">リセット</Button>
        </Stack>
        <output aria-live="polite">{result}</output>
      </Stack>
    </form>
  )
}
```

### 日付入力（期間）

```tsx
import { useState } from 'react'
import { DateInput, Field, Stack, splitDateRange } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  const [value, setValue] = useState('')
  // 値は「開始/終了」の 1 つの文字列。splitDateRange で開始と終了に分けられる
  const { start, end } = splitDateRange(value)
  return (
    <Stack gap={2}>
      <Field label="期間" hint="1 回目のクリックで開始日、2 回目で終了日を選びます">
        <DateInput name="period" range months={2} firstDayOfWeek={1} value={value} onValueChange={setValue} />
      </Field>
      <output aria-live="polite">{value ? `開始: ${start} / 終了: ${end}` : '未選択'}</output>
    </Stack>
  )
}
```

### ファイル添付（サーバーへのアップロード）

```tsx
import { useState } from 'react'
import { Button, Field, FileInput, Stack, type FileUploader } from '@hidemikimura/jimble-ui-react'

const STEP = 0.2
const INTERVAL_MS = 250

// 実際のアプリでは、ここでサーバーに送る。signal を fetch に渡すと、削除したときに通信も止まる。
//   const body = new FormData(); body.append('file', file)
//   const res = await fetch('/api/upload', { method: 'POST', body, signal })
//   return (await res.json()).id   // フォームには、この ID が送られる
const fakeUpload: FileUploader = (file, { onProgress, signal }) =>
  new Promise((resolve, reject) => {
    let n = 0
    const timer = setInterval(() => {
      n += STEP
      onProgress(Math.min(n, 1))
      if (n >= 1) {
        clearInterval(timer)
        if (file.name.includes('error')) reject(new Error('サーバーエラー'))
        else resolve(`file-${file.name}`)
      }
    }, INTERVAL_MS)
    signal.addEventListener('abort', () => clearInterval(timer))
  })

export default function Example() {
  const [result, setResult] = useState('')
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        setResult(JSON.stringify(new FormData(e.currentTarget).getAll('files')))
      }}
      onReset={() => setResult('')}
    >
      <Stack gap={4}>
        <Field label="資料" hint="名前に「error」を含むファイルは、失敗する例です" required>
          <FileInput name="files" multiple preview upload={fakeUpload} />
        </Field>
        <Stack direction="horizontal" gap={2}>
          <Button type="submit" variant="primary">
            送信
          </Button>
          <Button type="reset">リセット</Button>
        </Stack>
        <output aria-live="polite">{result}</output>
      </Stack>
    </form>
  )
}
```

### コードエディタ（変数の挿入と補完）

```tsx
import { useRef } from 'react'
import { Button, DropdownMenu, Field, MenuItem, Stack } from '@hidemikimura/jimble-ui-react'
import { CodeEditor, type CodeEditorHandle, type CodeEditorVariable } from '@hidemikimura/jimble-ui-react/code-editor'

// name は文書に書く名前、label はチップと候補に出す名前
const VARIABLES: CodeEditorVariable[] = [
  { name: 'customer_name', label: '顧客名' },
  { name: 'order_id', label: '注文番号', description: '#10001 の形式' },
  { name: 'delivery_date', label: 'お届け予定日' },
  { name: 'shop_url', label: 'ショップの URL' },
]

const INITIAL = '{{customer_name}} 様\n\nご注文（{{order_id}}）を承りました。\nお届け予定日: {{delivery_date}}'

export default function Example() {
  const editor = useRef<CodeEditorHandle>(null)
  return (
    <Stack gap={2} align="start">
      <Field label="通知メールの本文" hint="{{ を入力するか Ctrl+Space で、変数を補完できます">
        <CodeEditor ref={editor} name="body" rows={5} variables={VARIABLES} defaultValue={INITIAL} />
      </Field>
      {/* メニューで選んだ変数を、カーソルの位置に挿入する */}
      <DropdownMenu trigger={<Button size="sm">変数を挿入</Button>} onSelect={(value) => editor.current?.insertVariable(value)}>
        {VARIABLES.map((v) => (
          <MenuItem key={v.name} value={v.name}>
            {v.label}
          </MenuItem>
        ))}
      </DropdownMenu>
    </Stack>
  )
}
```
