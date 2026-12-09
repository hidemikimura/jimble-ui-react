// title: 基本（複数・形式とサイズの制限）
import { Field, FileInput } from '@hidemikimura/jimble-ui-react'

const FIVE_MB = 5 * 1024 * 1024

export default function Example() {
  return (
    <Field label="添付ファイル" hint="契約書や見積書を添付してください">
      <FileInput name="attachments" multiple accept=".pdf,image/*" maxSize={FIVE_MB} maxFiles={3} />
    </Field>
  )
}
