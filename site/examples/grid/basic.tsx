// title: 画面の幅に合わせて列の数を変える（minColumnWidth）
import { Card, Grid } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Grid minColumnWidth="12rem">
      <Card>
        売上
        <br />
        <strong>¥1,284,000</strong>
      </Card>
      <Card>
        注文
        <br />
        <strong>243 件</strong>
      </Card>
      <Card>
        新しい顧客
        <br />
        <strong>38 人</strong>
      </Card>
      <Card>
        平均の単価
        <br />
        <strong>¥5,284</strong>
      </Card>
    </Grid>
  )
}
