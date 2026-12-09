// title: 選択を state で持つ（value と onValueChange）
import { useState } from 'react'
import { Stack, Tab, TabList, TabPanel, Tabs } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  const [tab, setTab] = useState('items')
  return (
    <Stack gap={2}>
      <Tabs label="注文の詳細" value={tab} onValueChange={setTab}>
        <TabList>
          <Tab value="items">商品</Tab>
          <Tab value="history">履歴</Tab>
        </TabList>
        <TabPanel value="items">注文した商品の一覧です。</TabPanel>
        <TabPanel value="history">注文の履歴です。</TabPanel>
      </Tabs>
      <p style={{ margin: 0 }}>選択中: {tab}</p>
    </Stack>
  )
}
