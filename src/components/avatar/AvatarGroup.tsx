import { Children, isValidElement, type ComponentPropsWithRef, type ReactElement } from 'react'
import { getLocale, useTranslate } from '../../i18n'
import { cx } from '../../internal/cx'
import { AVATAR_SIZE, type AvatarProps, type AvatarSize } from './Avatar'

export type AvatarGroupPart = 'base' | 'more'

const DEFAULT_MAX = 5

// 重ねる: 2 つ目からは左に寄せ、境目に面の色の輪を付ける（「+N」も同じ）
const BASE =
  'jimble jb:inline-flex jb:align-middle jb:items-center ' +
  'jb:*:[--_avatar-ring:var(--_t-color-surface)] jb:[&>:not(:first-child)]:-ms-2'
const MORE =
  'jb:relative jb:inline-flex jb:shrink-0 jb:items-center jb:justify-center jb:rounded-full jb:font-medium jb:leading-none ' +
  'jb:bg-surface-sunken jb:text-fg-secondary jb:[box-shadow:0_0_0_2px_var(--_t-color-surface)] ' +
  'jb:outline jb:outline-1 jb:outline-transparent'

export interface AvatarGroupProps extends ComponentPropsWithRef<'div'> {
  /** 並べる数の上限。超えた分は「+N」にまとめる。既定は 5 */
  max?: number
  /** 群の名前（例: 担当者）。付けると `role="group"` の名前になる */
  label?: string
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<AvatarGroupPart, string>>
}

/** 正した上限（1 以上の整数。誤った値は 5） */
export function avatarLimit(max: number | undefined): number {
  return max !== undefined && Number.isFinite(max) && max >= 1 ? Math.floor(max) : DEFAULT_MAX
}

/**
 * アバターを重ねて並べる。`max` を超えた分は隠し、「+N」を出す。
 *
 * - 子は `Avatar`。大きさは、子に同じ `size` を付ける（「+N」は最初の子の大きさに合わせる）。
 * - 隠れた分は、描画にも読み上げにも出ない。「+N」は、隠れた人の名前を「ほか N 人（名前）」として読み上げる。
 * - `label` を付けると、群（`role="group"`）の名前になる（例: 担当者）。
 */
export function AvatarGroup({ max, label, className, classNames, children, ...rest }: AvatarGroupProps) {
  const t = useTranslate()
  const items = Children.toArray(children).filter(isValidElement) as ReactElement<AvatarProps>[]
  const limit = avatarLimit(max)
  const shown = items.slice(0, limit)
  const hidden = items.slice(limit)
  const size: AvatarSize = items[0]?.props.size ?? 'md'
  const name = label?.trim()

  const moreLabel = () => {
    const names = hidden.map((el) => el.props.name?.trim()).filter((n): n is string => !!n)
    const count = hidden.length
    if (!names.length) return t('avatarGroup.more', { count })
    const list = new Intl.ListFormat(getLocale(), { type: 'conjunction' }).format(names)
    return t('avatarGroup.moreNames', { count, names: list })
  }
  const more = hidden.length ? moreLabel() : ''

  return (
    <div
      data-jimble="avatar-group"
      data-part="base"
      role={name ? 'group' : undefined}
      aria-label={name || undefined}
      {...rest}
      className={cx(BASE, classNames?.base, className)}
    >
      {shown}
      {hidden.length ? (
        <span
          data-part="more"
          role="img"
          aria-label={more}
          title={more}
          className={cx(MORE, AVATAR_SIZE[size] ?? AVATAR_SIZE.md, classNames?.more)}
        >
          <span aria-hidden="true">+{hidden.length}</span>
        </span>
      ) : null}
    </div>
  )
}
