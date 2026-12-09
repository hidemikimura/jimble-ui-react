// title: 透明度も選ぶ（alpha）
import { ColorInput, Field, Stack } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Stack gap={4}>
      <Field label="ハイライトの色" hint="透けた色は #rrggbbaa で送信されます">
        <ColorInput name="highlight" alpha defaultValue="#facc1580" />
      </Field>
      <Field label="帯の色">
        <ColorInput
          name="band"
          alpha
          defaultValue="#4f46e5"
          presets="#4f46e5 #4f46e5b3 #4f46e566 #4f46e51a #00000080 #ffffff80"
        />
      </Field>
    </Stack>
  )
}
