---
title: フォームとの連携
order: 3
description: Field の役割と、フォーム部品の値・検証・送信・リセット
---

jimble-ui-react のフォーム部品は、中でネイティブの要素（`<input>`、`<textarea>`、`<select>` など）を使っています。`<form>` に置けば、ネイティブのフォーム部品と同じように送信・検証・リセットに参加します。React の状態管理（制御）にも、フォームに任せる書き方（非制御）にも使えます。

## Field の役割

[Field](../../components/field/) は、ラベル・ヒント・エラー・必須の表示を付ける入れ物です。中に置いたフォーム部品と、次のように結び付きます。

| Field の props | 中の部品に起きること                                                                                         |
| -------------- | ------------------------------------------------------------------------------------------------------------ |
| `label`        | `<label htmlFor>` で、最初に置いた部品の名前になる（`id` は自動で付く。自分で `id` を付けてもよい）          |
| `hint`         | 部品の `aria-describedby` に入る                                                                             |
| `error`        | 表示し、部品の `aria-describedby` に入れ、部品を `aria-invalid` にする                                       |
| `required`     | 「必須」の表示を出し、部品をネイティブの `required` にする（読み上げはネイティブの `required` で伝わる）    |
| `validate`     | 独自の検証。値を受け取ってエラーの文言を返す関数（下の [検証](#validation)）                                 |

```tsx
import { Field, Input } from '@hidemikimura/jimble-ui-react'

<Field label="メールアドレス" hint="ログインに使います" required>
  <Input type="email" name="email" autoComplete="email" />
</Field>
```

- 部品は React の Context で Field とつながります。Field の直下でなく、`div` などで包んだ中に置いても結び付きます。
- Field と結び付くのは、Input・Textarea・Select・Combobox・Checkbox・Switch・RadioGroup・DateInput・ColorInput・FileInput・DualListbox・Tree・CodeEditor です。
- 元の Web Components 版と違い、Shadow DOM が無いので、ラベル・ヒント・エラーは画面に見えている要素がそのまま IDREF で結ばれます。`aria-labelledby` などで、部品の中の要素を参照することもできます。

Field を使わないときは、次のどれかで名前を付けます。

- 外側の `<label htmlFor="id">`（部品に `id` を付ける）
- `aria-label`
- Checkbox・Switch・Radio は `children` の文字がラベルになります

<h2 id="values">値</h2>

- `name` があれば、`FormData` に含まれます。`name` が無い、`disabled`、祖先の `<fieldset disabled>` の場合は送信されません（ネイティブと同じ）。
- 制御（`value` + `onValueChange`）でも非制御（`defaultValue`）でも、`name` を付ければ送信に乗ります。
- Checkbox と Switch はチェック時だけ `value`（既定は `on`）を送信します。RadioGroup は選ばれた Radio の `value` を送信します。
- 画面の要素がそのまま値を持たない部品（Select・Combobox・DateInput・ColorInput・DualListbox、`upload` を使う FileInput など）は、名前付きの hidden input で送信します。値の書式は各ページを見てください（DateInput は `YYYY-MM-DD` など）。

<h2 id="validation">検証</h2>

ネイティブの制約検証（`required`、`type`、`minLength`、`maxLength`、`min`、`max`、`step`、`pattern`）が使えます。ブラウザ標準の文言ではなく、[辞書](../i18n/)の文言（「この項目は必須です」など）で表示されます。

- **エラーの表示は「触れた後」だけ**です。部品からフォーカスが外れた（blur）か、送信を試みて検証に失敗した後に表示されます。入力の途中では赤くなりません。状態は root の `data-invalid` / `data-touched` で CSS から選べます。
- Field の中では、ブラウザ標準の吹き出しの代わりに、Field のエラーとして表示します。Field の外では、部品は文言を表示せず（`aria-invalid` だけを付けます）、送信時にはブラウザ標準の吹き出しが出ます。
- `form.checkValidity()` / `reportValidity()` / `requestSubmit()` は、そのまま使えます。

### 独自の検証（validate）

Field の `validate` に、値を受け取ってエラーの文言を返す同期の関数を渡します。問題が無ければ `null`・`undefined`・空文字・`false` のどれかを返します。

```tsx
<Field
  label="パスワード（確認）"
  required
  validate={(value) => (value !== password ? 'パスワードが一致しません' : null)}
>
  <Input type="password" name="passwordConfirm" />
</Field>
```

- 値は、テキストや選択なら文字列、Checkbox・Switch なら真偽値、複数選択なら文字列の配列です。
- 最初の描画・値が変わったとき・フォーカスが外れたとき・`validate` を差し替えたときに呼ばれます（空の値でも呼ばれます）。表示は、ネイティブの検証と同じく「触れた後」です。
- エラーの間は、部品の `setCustomValidity` に文言が入るので、フォームの検証が通らず、送信されません。
- 関数が例外を投げたら「検証できませんでした」になります（開発中はコンソールに警告が出ます）。
- 非同期の検証（サーバーへの問い合わせ）は、`validate` ではできません。結果を state に持ち、`error` に渡します。

### サーバー側のエラー

送信の結果のエラーは、Field の `error` に渡します。`error` があると、触れたかどうかにかかわらず、すぐに表示され、部品が `aria-invalid` になります。値を直したら、`error` を消してください（部品の検証とは別なので、自動では消えません）。`error` は表示だけで、フォームの送信は止めません（止めたいときは `validate` を使います）。

```tsx
<Field label="ユーザー名" error={errors.username}>
  <Input name="username" onValueChange={() => setErrors((e) => ({ ...e, username: undefined }))} />
</Field>
```

## 送信

普通の `<form>` の `onSubmit` で受け取ります。非制御なら、`FormData` で値を集められます。

```tsx
import { useState, type FormEvent } from 'react'
import { Button, Field, Input, toast } from '@hidemikimura/jimble-ui-react'

export function ProfileForm() {
  const [saving, setSaving] = useState(false)
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault() // 検証に通ったときだけ呼ばれる
    setSaving(true)
    try {
      await save(Object.fromEntries(new FormData(event.currentTarget)))
      toast.success('保存しました')
    } finally {
      setSaving(false)
    }
  }
  return (
    <form onSubmit={handleSubmit}>
      <Field label="氏名" required>
        <Input name="name" />
      </Field>
      <Button type="submit" variant="primary" loading={saving}>
        保存
      </Button>
    </form>
  )
}
```

- **Button の `type` の既定は `button`** です（ネイティブの `<button>` は `submit`）。送信ボタンには `type="submit"` を書きます。
- Button はネイティブの `<button>` なので、ネイティブの送信ボタン（submitter）になります。`name` / `value` も送信され、`formAction` なども使えます。
- **Enter による送信**は、ネイティブの `<input>` の動作です（フォームに送信ボタンがあれば、または入力欄が 1 つだけなら、Enter で送信）。Textarea の Enter は改行です。
- **IME（日本語入力）の変換中の Enter は、確定として扱われます**。Input では、変換確定の Enter でフォームは送信されません。
- 送信を試みて検証に失敗すると、エラーのある部品すべてが「触れた」になり、エラーが表示されます。

## リセット

`<form>` の reset（`<Button type="reset">` や `form.reset()`）で、非制御の部品は `defaultValue` / `defaultChecked` に戻ります。ネイティブの要素を持たない部品（Select・Combobox・DateInput・ColorInput・FileInput・DualListbox・Tree・CodeEditor など）も、reset を受けて既定値に戻ります。

- 制御（`value`）の部品は、state を持っているアプリが値を戻します。reset では戻りません。
- reset は「触れた」状態を戻しません。表示中のエラーは、次に値が変わるか、フォーカスが外れたときに更新されます。エラーの表示まで含めて最初の状態に戻すには、`<form>` に `key` を付けて変え、作り直します。

  ```tsx
  const [formKey, setFormKey] = useState(0)
  <form key={formKey}>…</form>
  <Button onClick={() => setFormKey((k) => k + 1)}>入力を取り消す</Button>
  ```

## フォームのライブラリと組み合わせる

React Hook Form などは、非制御の部品として `name` と `ref` で、または制御の部品として `value` + `onValueChange` でつなげます。`ref` は Input・Textarea ではネイティブの要素を指します（部品ごとに、どの要素を指すかは API の表を見てください）。ライブラリ側の検証エラーは、Field の `error` に渡します。
