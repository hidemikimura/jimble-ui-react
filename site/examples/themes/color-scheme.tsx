// title: ライトとダークを並べる（それぞれの div の color-scheme に従う）
import { Alert, Button, Card, Field, Grid, Input, Stack } from '@hidemikimura/jimble-ui-react'

const SCHEMES = [
  { scheme: 'light', label: 'ライト' },
  { scheme: 'dark', label: 'ダーク' },
] as const

export default function Example() {
  return (
    <Grid minColumnWidth="15rem" gap={4}>
      {SCHEMES.map(({ scheme, label }) => (
        <div key={scheme} style={{ colorScheme: scheme }}>
          <Card
            header={<strong>{label}</strong>}
            footer={
              <Stack direction="horizontal" gap={2} justify="end">
                <Button>キャンセル</Button>
                <Button variant="primary">保存</Button>
              </Stack>
            }
          >
            <Stack gap={3}>
              <Alert variant="info">color-scheme: {scheme}</Alert>
              <Field label="メールアドレス">
                <Input type="email" defaultValue="taro@example.com" />
              </Field>
            </Stack>
          </Card>
        </div>
      ))}
    </Grid>
  )
}
