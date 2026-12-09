// title: 進み具合を、処理に合わせて更新する
import { useEffect, useRef, useState } from 'react'
import { Button, Progress, Stack, toast } from '@hidemikimura/jimble-ui-react'

const STEP = 10
const INTERVAL_MS = 300

export default function Example() {
  const [value, setValue] = useState(0)
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined)

  // 画面から外れたら、タイマーを止める
  useEffect(() => () => clearInterval(timer.current), [])

  const start = () => {
    clearInterval(timer.current)
    setValue(0)
    let current = 0
    timer.current = setInterval(() => {
      current = Math.min(100, current + STEP)
      setValue(current)
      if (current >= 100) {
        clearInterval(timer.current)
        toast.success('更新が終わりました')
      }
    }, INTERVAL_MS)
  }

  return (
    <Stack gap={3}>
      <Progress label="一括の更新" value={value} showValue />
      <Stack direction="horizontal" gap={2}>
        <Button variant="primary" onClick={start}>
          始める
        </Button>
      </Stack>
    </Stack>
  )
}
