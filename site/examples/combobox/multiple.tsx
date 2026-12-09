// title: 複数選択（multiple）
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
