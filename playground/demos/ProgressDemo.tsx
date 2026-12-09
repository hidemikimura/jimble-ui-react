import { useEffect, useRef, useState } from 'react'
import { Button, Stack } from '../../src'
import { Progress } from '../../src'

export const title = 'Progress'

const STEP = 10
const INTERVAL_MS = 300

function Runner() {
  const [value, setValue] = useState(0)
  const [message, setMessage] = useState('')
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined)

  useEffect(() => () => clearInterval(timer.current), [])

  const start = () => {
    clearInterval(timer.current)
    setValue(0)
    setMessage('')
    timer.current = setInterval(() => {
      setValue((v) => {
        const next = Math.min(100, v + STEP)
        if (next >= 100) {
          clearInterval(timer.current)
          setMessage('更新が終わりました')
        }
        return next
      })
    }, INTERVAL_MS)
  }

  return (
    <Stack gap={3}>
      <Progress label="一括の更新" value={value} showValue />
      <Stack direction="horizontal" gap={2} align="center">
        <Button variant="primary" onClick={start}>
          始める
        </Button>
        <span role="status">{message}</span>
      </Stack>
    </Stack>
  )
}

export default function ProgressDemo() {
  return (
    <div className="pg-stack">
      <Stack gap={5}>
        <Progress label="CSV の取り込み" value={45} showValue />
        <Progress label="設定の完了" value={3} max={5} showValue variant="success" />
        <Progress label="集計を準備しています" />
      </Stack>
      <Runner />
    </div>
  )
}
