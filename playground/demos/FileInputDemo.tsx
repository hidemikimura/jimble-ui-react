import { useState, type FormEvent } from 'react'
import { Button, Field } from '../../src'
import { FileInput, type FileUploader } from '../../src'

export const title = 'FileInput'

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
        else resolve('file-' + file.name)
      }
    }, INTERVAL_MS)
    signal.addEventListener('abort', () => clearInterval(timer))
  })

// 元の site/examples/file-input/*.html と同じ例
export default function FileInputDemo() {
  const [submitted, setSubmitted] = useState('')
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(JSON.stringify(new FormData(event.currentTarget).getAll('files')))
  }
  return (
    <>
      {/* 基本（複数・形式とサイズの制限） */}
      <Field label="添付ファイル" hint="契約書や見積書を添付してください">
        <FileInput name="attachments" multiple accept=".pdf,image/*" maxSize={5242880} maxFiles={3} />
      </Field>

      {/* サーバーへのアップロード（upload・進捗・再試行） */}
      <form className="pg-stack" onSubmit={handleSubmit} onReset={() => setSubmitted('')}>
        <Field label="資料" hint="名前に「error」を含むファイルは、失敗する例です" required>
          <FileInput name="files" multiple preview upload={fakeUpload} />
        </Field>
        <div className="pg-row">
          <Button type="submit" variant="primary">
            送信
          </Button>
          <Button type="reset">リセット</Button>
        </div>
        <output aria-live="polite">{submitted}</output>
      </form>

      {/* 無効 */}
      <FileInput aria-label="無効な添付" disabled />
    </>
  )
}
