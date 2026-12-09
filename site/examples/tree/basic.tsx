// title: 開閉だけの木（アイコンと件数つき、階層の線）
import { Badge, Icon, Tree, TreeItem } from '@hidemikimura/jimble-ui-react'
import { documentText, folder } from '@hidemikimura/jimble-ui-react/icons'

const folderIcon = <Icon icon={folder} />
const fileIcon = <Icon icon={documentText} />

export default function Example() {
  return (
    <Tree aria-label="フォルダ" guides>
      <TreeItem label="契約書" defaultExpanded icon={folderIcon} end={<Badge size="sm">3</Badge>}>
        <TreeItem label="2026 年度" icon={folderIcon}>
          <TreeItem label="山田商店.pdf" icon={fileIcon} />
        </TreeItem>
        <TreeItem label="ひな形.docx" icon={fileIcon} />
      </TreeItem>
      <TreeItem label="請求書" icon={folderIcon}>
        <TreeItem label="10 月分.pdf" icon={fileIcon} />
      </TreeItem>
    </Tree>
  )
}
