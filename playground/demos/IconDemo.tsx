import { Icon } from '../../src'
import * as icons from '../../src/icons'
import type { IconDef } from '../../src/icons'

export const title = 'Icon'

const all = Object.values(icons).filter((v): v is IconDef => typeof v === 'object' && v !== null && 'viewBox' in v)

export default function IconDemo() {
  return (
    <>
      <div className="pg-row">
        <Icon icon={icons.check} size="sm" />
        <Icon icon={icons.check} />
        <Icon icon={icons.check} size="lg" />
        <Icon icon={icons.check} size="xl" label="完了" />
      </div>
      <div className="pg-row" style={{ color: '#6b7280' }}>
        {all.map((icon) => (
          <span key={icon.name} title={icon.name}>
            <Icon icon={icon} />
          </span>
        ))}
      </div>
    </>
  )
}
