import { Button, Icon } from '../../src'
import { trash } from '../../src/icons'
import { Tooltip } from '../../src'

export const title = 'Tooltip'

export default function TooltipDemo() {
  return (
    <>
      <div className="pg-row">
        <Tooltip text="変更内容を保存します">
          <Button variant="primary">保存</Button>
        </Tooltip>
        <Tooltip text="削除">
          <Button iconOnly aria-label="削除">
            <Icon icon={trash} size="sm" />
          </Button>
        </Tooltip>
        <Tooltip text="ヘルプを開く">
          <a href="#tooltip-help">ヘルプ</a>
        </Tooltip>
      </div>
      <div className="pg-row">
        <Tooltip
          multiline
          text={'1 ページに表示する件数を変更します。\n50 件を超えると、表示に時間がかかることがあります。'}
        >
          <Button>表示件数</Button>
        </Tooltip>
        <Tooltip text="改行なし（既定）は 1 行のまま表示します">
          <Button>1 行</Button>
        </Tooltip>
      </div>
      <div className="pg-row" style={{ padding: '2.5rem 6rem' }}>
        <Tooltip text="上（既定）">
          <Button>上</Button>
        </Tooltip>
        <Tooltip text="下" placement="bottom">
          <Button>下</Button>
        </Tooltip>
        <Tooltip text="左" placement="left">
          <Button>左</Button>
        </Tooltip>
        <Tooltip text="右" placement="right">
          <Button>右</Button>
        </Tooltip>
      </div>
    </>
  )
}
