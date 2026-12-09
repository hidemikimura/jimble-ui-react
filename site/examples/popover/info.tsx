// title: 見出しのない補足（label で名前を付ける）
import type { CSSProperties } from 'react'
import {
  Button,
  DescriptionItem,
  DescriptionList,
  Icon,
  Popover,
} from '@hidemikimura/jimble-ui-react'
import { commandLine } from '@hidemikimura/jimble-ui-react/icons'

const narrow = { '--jimble-popover-width': '16rem' } as CSSProperties

export default function Example() {
  return (
    <Popover
      label="キーボードの操作"
      style={narrow}
      trigger={
        <Button variant="ghost" prefix={<Icon icon={commandLine} />}>
          ショートカット
        </Button>
      }
    >
      <DescriptionList>
        <DescriptionItem label="保存">Ctrl + S</DescriptionItem>
        <DescriptionItem label="検索">Ctrl + K</DescriptionItem>
        <DescriptionItem label="閉じる">Esc</DescriptionItem>
      </DescriptionList>
    </Popover>
  )
}
