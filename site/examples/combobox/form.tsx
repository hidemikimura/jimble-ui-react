// title: フォームの送信とリセット
import { useState } from 'react'
import { Button, Combobox, ComboboxOption, Field, Stack } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  const [result, setResult] = useState('')
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        setResult(JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))))
      }}
      onReset={() => setResult('')}
    >
      <Stack gap={4}>
        <Field label="国" required>
          <Combobox name="country" match="starts-with">
            <ComboboxOption value="jp" keywords="にほん にっぽん japan">
              日本
            </ComboboxOption>
            <ComboboxOption value="us" keywords="あめりか べいこく america">
              アメリカ
            </ComboboxOption>
            <ComboboxOption value="fr" keywords="ふらんす france">
              フランス
            </ComboboxOption>
            <ComboboxOption value="de" keywords="どいつ germany">
              ドイツ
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
