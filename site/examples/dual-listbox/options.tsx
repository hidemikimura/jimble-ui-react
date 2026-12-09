// title: 見出し・すべて移す・上限（availableLabel / selectedLabel / moveAll / maxItems）
import { DualListbox, Field, type DualListboxItem } from '@hidemikimura/jimble-ui-react'

const CHANNELS: DualListboxItem[] = [
  { value: 'mail', label: 'メール' },
  { value: 'slack', label: 'Slack' },
  { value: 'teams', label: 'Teams' },
  { value: 'sms', label: 'SMS' },
  { value: 'push', label: 'プッシュ通知' },
]

export default function Example() {
  return (
    <Field label="通知先" hint="最大 3 件まで選べます">
      <DualListbox
        name="channels"
        options={CHANNELS}
        availableLabel="通知できる先"
        selectedLabel="通知する先"
        moveAll
        maxItems={3}
      />
    </Field>
  )
}
