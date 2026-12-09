// 画面の例: ログイン（元: theme-lab/src/pages/login.ts）。ヘッダーとサイドバーの無い画面。
// エラーの見え方を確認するため、元と同じく、エラーの通知は常に表示する
import { Alert, Button, Card, Checkbox, Field, Input } from '@hidemikimura/jimble-ui-react'
import { Link } from '../router'
import type { PageProps } from '../routes'
import { spaClick } from './sample/links'

export function Login(_props: PageProps) {
  return (
    <div className="login">
      <Card>
        <div className="stack">
          <h2>ログイン</h2>
          <Field label="メールアドレス" required>
            <Input type="email" name="email" autoComplete="email" />
          </Field>
          <Field label="パスワード" required hint="8 文字以上">
            <Input type="password" name="password" autoComplete="current-password" />
          </Field>
          <Checkbox>ログインしたままにする</Checkbox>
          <Button variant="primary" block href="/" onClick={spaClick('/')}>
            ログイン
          </Button>
          <Alert variant="danger">メールアドレスまたはパスワードが正しくありません。</Alert>
          <Link href="/">パスワードを忘れた方</Link>
        </div>
      </Card>
    </div>
  )
}
