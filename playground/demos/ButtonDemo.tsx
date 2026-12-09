import { Button, Icon } from '../../src'
import { plus, trash } from '../../src/icons'

export const title = 'Button'

export default function ButtonDemo() {
  return (
    <>
      <div className="pg-row">
        <Button variant="primary">保存</Button>
        <Button>キャンセル</Button>
        <Button variant="danger">削除</Button>
        <Button variant="ghost">詳細</Button>
      </div>
      <div className="pg-row">
        <Button size="sm">小</Button>
        <Button size="md">中</Button>
        <Button size="lg">大</Button>
        <Button loading>保存中</Button>
        <Button disabled>無効</Button>
      </div>
      <div className="pg-row">
        <Button variant="primary" prefix={<Icon icon={plus} size="sm" />}>
          追加
        </Button>
        <Button iconOnly aria-label="削除">
          <Icon icon={trash} size="sm" />
        </Button>
        <Button href="#button">リンク</Button>
      </div>
    </>
  )
}
