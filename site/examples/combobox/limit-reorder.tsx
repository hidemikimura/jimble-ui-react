// title: 上限と並べ替え（maxItems・reorderable）
import { Combobox, ComboboxOption, Field } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Field
      label="担当者（優先順）"
      hint="最大 3 名。チップにフォーカス（入力欄で ←）して Alt + ← → で並べ替え、Delete で削除。ドラッグでも並べ替えられます"
    >
      <Combobox
        name="owners"
        multiple
        reorderable
        maxItems={3}
        defaultValue={['sato', 'suzuki', 'takahashi']}
        placeholder="担当者を追加"
      >
        <ComboboxOption value="sato" keywords="さとう">
          佐藤 花子
        </ComboboxOption>
        <ComboboxOption value="suzuki" keywords="すずき">
          鈴木 一郎
        </ComboboxOption>
        <ComboboxOption value="takahashi" keywords="たかはし">
          高橋 健
        </ComboboxOption>
        <ComboboxOption value="tanaka" keywords="たなか">
          田中 美咲
        </ComboboxOption>
      </Combobox>
    </Field>
  )
}
