// title: サーバーへのアップロード（upload・進捗・再試行）
import { useState } from 'react'
import { Button, Field, FileInput, Stack, type FileUploader } from '@hidemikimura/jimble-ui-react'

const STEP = 0.2
const INTERVAL_MS = 250

// 実際のアプリでは、ここでサーバーに送る。signal を fetch に渡すと、削除したときに通信も止まる。
//   const body = new FormData(); body.append('file', file)
//   const res = await fetch('/api/upload', { method: 'POST', body, signal })
//   return (await res.json()).id   // フォームには、この ID が送られる
const fakeUpload: FileUploader = (file, { onProgress, signal }) =>
  new Promise((resolve, reject) => {
    let n = 0
    const timer = setInterval(() => {
      n += STEP
      onProgress(Math.min(n, 1))
      if (n >= 1) {
        clearInterval(timer)
        if (file.name.includes('error')) reject(new Error('サーバーエラー'))
        else resolve(`file-${file.name}`)
      }
    }, INTERVAL_MS)
    signal.addEventListener('abort', () => clearInterval(timer))
  })

export default function Example() {
  const [result, setResult] = useState('')
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        setResult(JSON.stringify(new FormData(e.currentTarget).getAll('files')))
      }}
      onReset={() => setResult('')}
    >
      <Stack gap={4}>
        <Field label="資料" hint="名前に「error」を含むファイルは、失敗する例です" required>
          <FileInput name="files" multiple preview upload={fakeUpload} />
        </Field>
        <Stack direction="horizontal" gap={2}>
          <Button type="submit" variant="primary">
            送信
          </Button>
          <Button type="reset">リセット</Button>
        </Stack>
        <output aria-live="polite">{result}</output>
      </Stack>
    </form>
  )
}
