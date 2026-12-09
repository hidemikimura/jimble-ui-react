// title: 4 つの段階を並べて比べる（data-jimble-density を、それぞれの section に付けている）
import { Button, Card, Checkbox, Field, Grid, Input, Stack } from '@hidemikimura/jimble-ui-react'

const LEVELS = ['compact', 'default', 'comfortable', 'spacious'] as const

export default function Example() {
  return (
    <Grid minColumnWidth="15rem" gap={4}>
      {LEVELS.map((level) => (
        <section key={level} data-jimble-density={level} aria-label={level}>
          <Card header={<strong>{level}</strong>}>
            <Stack gap={3}>
              <Field label="氏名">
                <Input defaultValue="山田 太郎" />
              </Field>
              <Checkbox defaultChecked>お知らせを受け取る</Checkbox>
              <Stack direction="horizontal" gap={2} justify="end">
                <Button>取り消す</Button>
                <Button variant="primary">保存</Button>
              </Stack>
            </Stack>
          </Card>
        </section>
      ))}
    </Grid>
  )
}
