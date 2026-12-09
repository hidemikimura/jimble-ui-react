// title: 基本（field と組み合わせる）
import { Combobox, ComboboxOption, Field, Stack } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Stack gap={4}>
      <Field label="都道府県" hint="読み（ひらがな）でも絞り込めます">
        <Combobox name="pref" placeholder="入力して絞り込み" clearable>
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
          <ComboboxOption value="okinawa" keywords="おきなわ" disabled>
            沖縄県（準備中）
          </ComboboxOption>
        </Combobox>
      </Field>
      <Field label="担当者" required>
        <Combobox name="owner" defaultValue="suzuki">
          <ComboboxOption value="sato" keywords="さとう">
            佐藤 花子
          </ComboboxOption>
          <ComboboxOption value="suzuki" keywords="すずき">
            鈴木 一郎
          </ComboboxOption>
          <ComboboxOption value="takahashi" keywords="たかはし">
            高橋 健
          </ComboboxOption>
        </Combobox>
      </Field>
    </Stack>
  )
}
