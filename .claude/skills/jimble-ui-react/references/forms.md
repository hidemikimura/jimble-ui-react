<!-- 生成物: scripts/gen-skill.ts が作る。直接編集しない。 -->

# フォームの検証・送信・リセット

`Field` と、フォーム部品の値・検証・送信・リセットの詳細。基本は SKILL.md の「2. フォームの値と検証」。

## Field の契約

- `Field` は中の部品に、`label`（`<label htmlFor>`。`id` は自動）・`hint`（`aria-describedby`）・`error`（表示 + `aria-invalid`）・`required`（「必須」の表示 + 部品のネイティブの `required`）・`validate` を結び付ける。
- 部品とは React の Context でつながるので、`div` などで包んだ中に置いてもよい。
- 結び付くのは、このライブラリの Input・Textarea・Select・Combobox・Checkbox・Switch・RadioGroup・DateInput・ColorInput・FileInput・DualListbox・Tree・CodeEditor だけ。**ネイティブの `<input>` を中に置いても結び付かない。**
- 1 つの `Field` に部品を複数置ける（姓と名）。検証は部品ごと、エラーはその部品に付く。**部品には区別できる `aria-label`** を付ける（読み上げは「氏名 姓」）。
- 必須の印は表示だけ。`required` は `Field` に書けば部品に伝わる。

## 値と送信

- `name` を付けた部品だけが `FormData` に乗る。`disabled`・`<fieldset disabled>` の中は送信されない。制御でも非制御でも、`name` があれば乗る。
- Checkbox / Switch はチェック時だけ `value`（既定 `on`）。複数選択（Combobox `multiple`・DualListbox・Tree）は同じ `name` で複数（`FormData.getAll`）。DateInput の期間は `開始/終了` の 1 つの文字列（`splitDateRange`）。
- 送信は普通の `<form onSubmit>`。検証に通ったときだけ呼ばれる。非制御なら `Object.fromEntries(new FormData(e.currentTarget))`。
- **`Button` の `type` の既定は `button`**。送信ボタンには `type="submit"`。送信中は `loading`。
- IME の変換確定の Enter では送信されない。`form.checkValidity()` / `reportValidity()` / `requestSubmit()` はそのまま使える。
- React Hook Form などは、非制御なら `name` + `ref`、制御なら `value` + `onValueChange` でつなぎ、ライブラリの検証エラーは `error` に渡す。

## 検証

- ネイティブの制約（`required`・`type`・`minLength`・`maxLength`・`min`・`max`・`step`・`pattern`）が使える。文言はライブラリの辞書（「この項目は必須です」など）。
- **エラーの表示は「触れた後」だけ**（blur した後か、送信を試みて失敗した後）。入力の途中では出ない。`Field` の外では文言を出さず `aria-invalid` だけ（送信時はブラウザの吹き出し）。
- 部品自身の検証（DateInput の書式・範囲、ColorInput の形式、FileInput のアップロード中・失敗）は、触れた後に `Field` のエラーとして出る。`validate` で上書きされない。

### validate

- `validate={(value) => エラーの文言 | null}`。**同期だけで、値だけを受け取る**（`Promise` は返せない。2 つ目の引数は無い）。問題なしは `null`・`undefined`・空文字・`false`。
- 値（型 `FieldValue`）: テキスト・選択・日付は文字列、Checkbox・Switch は真偽値、複数選択は文字列の配列、FileInput はファイル名（フォルダーから追加したものは相対パス）の配列。
- 呼ばれるのは、最初の描画・値が変わったとき・blur・**`validate` を差し替えたとき**。**空の値でも呼ばれる**ので、空を許すなら空で `null` を返す。
- **ほかの state に依存する検証は、関数の中で state を読むだけ**。インラインの関数は描画のたびに差し替わるので、state が変わると自動で検証し直される（パスワードの確認・合計の文字数など）。
- 部品を制御にして値を書き換えても、自動でやり直される（フリガナの自動入力など）。元の Web Components 版の `validateNow()`・`showErrors()`・`hideErrors()` は無い。
- エラーの間はフォームの検証が通らず、送信されない。例外を投げると「検証できませんでした」になる。
- 部品で自分で `setCustomValidity` を呼ばない（`validate` の結果で上書きされる）。
- **非同期の確認**（サーバーへの問い合わせ）は `validate` の外で行い、結果を state に入れて `validate` から読む。結果が出るまで「確認中です」を返せば送信も止まる（下の例のアカウント名）。

```tsx
<Field
  label="パスワード（確認）"
  required
  validate={(value) => (value !== password ? 'パスワードが一致しません' : null)}
>
  <Input type="password" name="passwordConfirm" />
</Field>
```

## サーバー側のエラー（error）

- 送信の結果のエラーは `Field` の `error` に渡す。**触れたかどうかによらず、すぐ表示される**。`error` は部品の検証より優先して表示される。
- `error` は表示だけで、**送信は止めない**（止めるなら `validate`）。値を直したらアプリが `error` を消す（自動では消えない）。
- 触れる前からエラーを見せたいときも `error` に渡す。

```tsx
<Field label="ユーザー名" error={errors.username}>
  <Input name="username" onValueChange={() => setErrors((e) => ({ ...e, username: undefined }))} />
</Field>
```

## リセット

- `<Button type="reset">` か `form.reset()` で、非制御の部品は `defaultValue` / `defaultChecked` に戻る（Select・Combobox・DateInput・FileInput・Tree・CodeEditor なども）。
- **制御（`value`）の部品は reset で戻らない**。state を持つアプリが戻す。
- reset は「触れた」状態を戻さない。エラーの表示まで最初に戻すなら、`<form key={formKey}>` の `key` を変えて作り直す。

### 例（独自の検証・同期と非同期）

```tsx
import { useRef, useState } from 'react'
import { Button, Field, Input, Stack, type FieldValue } from '@hidemikimura/jimble-ui-react'

// 同期の検証: 値を受け取り、エラーメッセージ（文字列）を返す。問題なければ null
function validateEmail(value: FieldValue) {
  if (!value) return '必須です。'
  if (!String(value).endsWith('@example.com')) return '社用アドレス（@example.com）を入力してください。'
  return null
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export default function Example() {
  const [result, setResult] = useState('')
  // 非同期の確認（サーバーへの問い合わせなど）は validate の外で行い、結果を state に入れる
  const [checked, setChecked] = useState<{ value: string; taken: boolean } | null>(null)
  const latest = useRef('')

  const checkUser = async (value: string) => {
    latest.current = value
    await sleep(400) // 通信の代わり
    if (latest.current !== value) return // 古い結果は捨てる
    setChecked({ value, taken: value === 'admin' })
  }

  // validate は state を読むだけ（同期）。state が変わると、validate が作り直されて検証し直される
  const validateUser = (value: FieldValue) => {
    if (!value) return '必須です。'
    if (checked?.value !== value) return '確認中です。' // 結果が出るまでは送信されない
    return checked.taken ? 'このユーザー名は使われています。' : null
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        setResult('送信しました: ' + JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))))
      }}
    >
      <Stack gap={4}>
        <Field label="メールアドレス" hint="社用アドレス（@example.com）を入力してください" validate={validateEmail}>
          <Input type="email" name="email" autoComplete="email" />
        </Field>
        <Field
          label="アカウント名"
          hint="名前が使われていないか、入力後にサーバーで確認します（「admin」は使用済みの例）"
          validate={validateUser}
        >
          <Input name="user" autoComplete="off" onValueChange={(value) => void checkUser(value)} />
        </Field>
        <div>
          <Button type="submit" variant="primary">
            登録
          </Button>
        </div>
        <output aria-live="polite">{result}</output>
      </Stack>
    </form>
  )
}
```

### 1 つの Field に部品が複数

```tsx
import { useState } from 'react'
import { Button, Field, Input, Stack, type FieldValue } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  const [result, setResult] = useState('')
  // ほかの部品の値は、state に持って validate から読む（元の context.get(name) の代わり）
  const [lastName, setLastName] = useState('')
  const [firstName, setFirstName] = useState('')

  // 部品ごとに、その部品の値で呼ばれる。state が変わると、すべての部品が検証し直される
  const validate = (value: FieldValue) => {
    if (!value) return '姓と名を入力してください。'
    return lastName.length + firstName.length > 10 ? '氏名は合わせて 10 文字以内で入力してください。' : null
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        setResult('送信しました: ' + JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))))
      }}
    >
      <Stack gap={4}>
        <Field label="氏名" hint="姓と名を合わせて 10 文字以内で入力してください" validate={validate}>
          <Stack direction="horizontal" gap={2}>
            {/* 読み上げの名前は「氏名 姓」「氏名 名」になる */}
            <Input
              name="last_name"
              aria-label="姓"
              placeholder="山田"
              autoComplete="family-name"
              value={lastName}
              onValueChange={setLastName}
            />
            <Input
              name="first_name"
              aria-label="名"
              placeholder="太郎"
              autoComplete="given-name"
              value={firstName}
              onValueChange={setFirstName}
            />
          </Stack>
        </Field>
        <div>
          <Button type="submit" variant="primary">
            登録
          </Button>
        </div>
        <output aria-live="polite">{result}</output>
      </Stack>
    </form>
  )
}
```

### 必須（送信すると検証メッセージが出る）

```tsx
import { Button, Field, Input, Stack } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <form onSubmit={(e) => e.preventDefault()}>
      <Stack gap={4}>
        <Field label="お名前" required>
          <Input name="name" autoComplete="name" />
        </Field>
        <Field label="メールアドレス" required hint="例: taro@example.com">
          <Input type="email" name="email" autoComplete="email" />
        </Field>
        <div>
          <Button type="submit" variant="primary">
            送信
          </Button>
        </div>
      </Stack>
    </form>
  )
}
```
