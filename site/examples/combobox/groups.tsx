// title: 候補のグループ分け（group）
import { Combobox, ComboboxOption, Field } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Field label="都市" hint="見出しごとにまとまります。矢印キーは見出しを飛ばして候補を移動します">
      <Combobox name="city" placeholder="都市を選択">
        <ComboboxOption value="tokyo" group="関東" keywords="とうきょう">
          東京
        </ComboboxOption>
        <ComboboxOption value="osaka" group="関西" keywords="おおさか">
          大阪
        </ComboboxOption>
        <ComboboxOption value="yokohama" group="関東" keywords="よこはま">
          横浜
        </ComboboxOption>
        <ComboboxOption value="kyoto" group="関西" keywords="きょうと">
          京都
        </ComboboxOption>
        <ComboboxOption value="sapporo" group="北海道" keywords="さっぽろ">
          札幌
        </ComboboxOption>
        <ComboboxOption value="other">その他</ComboboxOption>
      </Combobox>
    </Field>
  )
}
