import { Badge, Button, Field, Input } from '../../src'
import { Stack } from '../../src'

export const title = 'Stack'

export default function StackDemo() {
  return (
    <Stack gap={6}>
      {/* 縦に並べる（フォームの項目）と、横に並べる（ボタン） */}
      <Stack gap={4}>
        <Field label="氏名">
          <Input name="name" autoComplete="name" />
        </Field>
        <Field label="メールアドレス">
          <Input name="email" type="email" autoComplete="email" />
        </Field>
        <Stack direction="horizontal" gap={2} justify="end">
          <Button>取り消す</Button>
          <Button variant="primary">保存</Button>
        </Stack>
      </Stack>
      {/* 両端にそろえる・中央にそろえる・折り返す */}
      <Stack direction="horizontal" justify="between" align="center">
        <strong>注文 #1024</strong>
        <Badge variant="info">新規</Badge>
      </Stack>
      <Stack direction="horizontal" gap={2} wrap>
        {['東京', '大阪', '名古屋', '福岡', '札幌', '仙台'].map((city) => (
          <Badge key={city}>{city}</Badge>
        ))}
      </Stack>
    </Stack>
  )
}
