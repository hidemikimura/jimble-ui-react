// title: 手動で切り替える（activation="manual"）と縦向き
import { Stack, Tab, TabList, TabPanel, Tabs } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Stack gap={6}>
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
    </Stack>
  )
}
