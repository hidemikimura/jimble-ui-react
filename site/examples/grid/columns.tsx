// title: 列の数を決める（2 列のフォーム）
import { Field, Grid, Input } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Grid columns={2} gap={4}>
      <Field label="姓">
        <Input name="family-name" autoComplete="family-name" />
      </Field>
      <Field label="名">
        <Input name="given-name" autoComplete="given-name" />
      </Field>
      <Field label="郵便番号">
        <Input name="postal-code" autoComplete="postal-code" />
      </Field>
      <Field label="都道府県">
        <Input name="region" autoComplete="address-level1" />
      </Field>
    </Grid>
  )
}
