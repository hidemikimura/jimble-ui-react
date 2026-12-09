import { Card, Field, Input } from '../../src'
import { Grid } from '../../src'

export const title = 'Grid'

const STATS = [
  ['売上', '¥1,284,000'],
  ['注文', '243 件'],
  ['新しい顧客', '38 人'],
  ['平均の単価', '¥5,284'],
] as const

export default function GridDemo() {
  return (
    <div className="pg-stack">
      {/* 画面の幅に合わせて列の数を変える（minColumnWidth） */}
      <Grid minColumnWidth="12rem">
        {STATS.map(([label, value]) => (
          <Card key={label}>
            {label}
            <br />
            <strong>{value}</strong>
          </Card>
        ))}
      </Grid>
      {/* 列の数を決める（2 列のフォーム） */}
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
    </div>
  )
}
