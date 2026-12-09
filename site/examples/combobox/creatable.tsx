// title: 一覧にない値の追加（creatable）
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
