// title: 基本（サイズと色）
import { Icon, Stack } from '@hidemikimura/jimble-ui-react'
import { check, exclamationTriangle } from '@hidemikimura/jimble-ui-react/icons'

export default function Example() {
  return (
    <Stack direction="horizontal" gap={3} align="center" wrap>
      <Icon icon={check} size="sm" />
      <Icon icon={check} />
      <Icon icon={check} size="lg" />
      <Icon icon={check} size="xl" />
      <span style={{ color: '#b91c1c' }}>
        <Icon icon={exclamationTriangle} size="lg" />
      </span>
    </Stack>
  )
}
