import { Tab, TabList, TabPanel, Tabs } from '../../src'

export const title = 'Tabs'

export default function TabsDemo() {
  return (
    <>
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
      <Tabs label="手動で切り替え" activation="manual">
        <TabList>
          <Tab value="a">一般</Tab>
          <Tab value="b">通知</Tab>
        </TabList>
        <TabPanel value="a">矢印キーでフォーカスを動かし、Enter / Space で切り替えます。</TabPanel>
        <TabPanel value="b">通知の設定です。</TabPanel>
      </Tabs>
      <Tabs label="縦向き" orientation="vertical">
        <TabList>
          <Tab value="x">プロフィール</Tab>
          <Tab value="y">セキュリティ</Tab>
        </TabList>
        <TabPanel value="x">上下の矢印キーで移動します。</TabPanel>
        <TabPanel value="y">パスワードと二段階認証の設定です。</TabPanel>
      </Tabs>
    </>
  )
}
