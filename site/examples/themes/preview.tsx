// title: 既製のテーマを並べて比べる（data-jimble-theme で、それぞれの section の中だけに効かせている）
// frame: 600
import '@hidemikimura/jimble-ui-react/themes/ocean.css'
import '@hidemikimura/jimble-ui-react/themes/forest.css'
import '@hidemikimura/jimble-ui-react/themes/plum.css'
import '@hidemikimura/jimble-ui-react/themes/sand.css'
import '@hidemikimura/jimble-ui-react/themes/high-contrast.css'
import { Badge, Button, Card, Field, Grid, Input, Stack, Switch } from '@hidemikimura/jimble-ui-react'

const THEMES = [
  { name: 'ocean', badge: '青' },
  { name: 'forest', badge: '緑' },
  { name: 'plum', badge: '紫' },
  { name: 'sand', badge: '橙' },
  { name: 'high-contrast', badge: '高コントラスト' },
] as const

export default function Example() {
  return (
    <Grid minColumnWidth="15rem" gap={4}>
      {THEMES.map(({ name, badge }) => (
        <section key={name} data-jimble-theme={name} aria-label={name}>
          <Card
            header={
              <Stack direction="horizontal" justify="between" align="center">
                <strong>{name}</strong>
                <Badge variant="primary">{badge}</Badge>
              </Stack>
            }
            footer={
              <Stack direction="horizontal" gap={2} justify="end">
                <Button>キャンセル</Button>
                <Button variant="primary">保存</Button>
              </Stack>
            }
          >
            <Stack gap={3}>
              <Field label="名前">
                <Input defaultValue="山田 太郎" />
              </Field>
              <Switch defaultChecked>通知を受け取る</Switch>
            </Stack>
          </Card>
        </section>
      ))}
    </Grid>
  )
}
