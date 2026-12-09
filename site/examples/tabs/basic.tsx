// title: 基本（矢印キーで移動と切り替え）
import { Tab, TabList, TabPanel, Tabs } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Tabs label="注文の表示">
      <TabList>
        <Tab value="all">すべて</Tab>
        <Tab value="open">未処理</Tab>
        <Tab value="done" disabled>
          完了（無効）
        </Tab>
        <Tab value="cancel">キャンセル</Tab>
      </TabList>
      <TabPanel value="all">すべての注文を表示しています。</TabPanel>
      <TabPanel value="open">未処理の注文を表示しています。</TabPanel>
      <TabPanel value="done">完了した注文を表示しています。</TabPanel>
      <TabPanel value="cancel">キャンセルした注文を表示しています。</TabPanel>
    </Tabs>
  )
}
