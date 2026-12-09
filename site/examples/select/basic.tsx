// title: 基本（field と組み合わせる）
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
