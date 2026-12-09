import { useState, type ComponentPropsWithRef } from 'react'
import { user } from '../../icons/generated'
import { cx } from '../../internal/cx'
import { renderIcon } from '../../internal/render-icon'
import { initials } from './initials'

export type AvatarSize = 'sm' | 'md' | 'lg'
export type AvatarShape = 'circle' | 'square'
export type AvatarPart = 'base' | 'image' | 'initials'

// クラス名は完全な文字列リテラルで書く（Tailwind のスキャナが検出できるように）。公開 API ではない。
// 大きさは間隔の倍数（余白の段階で変わる）。--jimble-avatar-size を書くと、そちらが勝つ。
// AvatarGroup の「+N」も同じ表を使う。
export const AVATAR_SIZE: Record<AvatarSize, string> = {
  sm: 'jb:size-[var(--jimble-avatar-size,calc(var(--_t-spacing)_*_6))] jb:text-xs',
  md: 'jb:size-[var(--jimble-avatar-size,calc(var(--_t-spacing)_*_8))] jb:text-sm',
  lg: 'jb:size-[var(--jimble-avatar-size,calc(var(--_t-spacing)_*_10))] jb:text-base',
}
const SHAPE: Record<AvatarShape, string> = {
  circle: 'jb:rounded-full',
  square: 'jb:[border-radius:var(--jimble-avatar-radius,var(--_t-radius-md))]',
}
// 元の host（inline-flex + vertical-align: middle）と base を 1 つの要素にまとめる
const BASE =
  'jimble jb:align-middle jb:relative jb:inline-flex jb:shrink-0 jb:items-center jb:justify-center jb:overflow-hidden ' +
  'jb:select-none jb:font-medium jb:leading-none ' +
  'jb:bg-(--jimble-avatar-bg,var(--_t-color-surface-accent-strong)) jb:[color:var(--jimble-avatar-text,var(--_t-color-fg-accent))] ' +
  'jb:[box-shadow:0_0_0_2px_var(--jimble-avatar-ring,var(--_avatar-ring,transparent))] jb:outline jb:outline-1 jb:outline-transparent'

export interface AvatarProps extends Omit<ComponentPropsWithRef<'span'>, 'children'> {
  /** 名前（頭文字と、読み上げる名前） */
  name?: string
  /** 画像の URL。読めなかったときは頭文字に戻る */
  src?: string
  /** 大きさ: 24 / 32 / 40px。既定は md */
  size?: AvatarSize
  /** `circle`（人。既定）か `square`（組織・プロジェクト） */
  shape?: AvatarShape
  /** 読み上げから外す（隣に名前の文字があるとき） */
  decorative?: boolean
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<AvatarPart, string>>
}

/**
 * 人（担当者・作成者・ユーザー）を、画像か頭文字の小さな丸で示す。
 *
 * - `name` は頭文字と、読み上げる名前になる（`role="img"`）。隣に名前の文字があるときは `decorative` にして、
 *   読み上げから外す（同じ名前を 2 回読ませない）。`name` が無いときも、飾りとして扱う。
 * - `src` の画像が読めなかったとき・`src` が無いときは、頭文字を出す。名前も無いときは、人の形のアイコン。
 *   `src` を変えると、もう一度画像を試す。
 * - 頭文字は、ラテン文字の名前なら最初と最後の語から 2 文字（Hanako Sato → HS）、日本語などは最初の 1 文字（佐藤 花子 → 佐）。
 * - 重ねて並べるときは `AvatarGroup` に入れる。
 *
 * @cssprop [--jimble-avatar-size=size に応じる] - 大きさ（幅と高さ）
 * @cssprop [--jimble-avatar-bg=var(--jimble-color-surface-accent-strong)] - 頭文字の背景色
 * @cssprop [--jimble-avatar-text=var(--jimble-color-text-accent)] - 頭文字の色
 * @cssprop [--jimble-avatar-radius=var(--jimble-radius-md)] - `shape="square"` の角丸
 * @cssprop [--jimble-avatar-ring=transparent] - 外側の輪の色（`AvatarGroup` の中では面の色）
 */
export function Avatar({
  name = '',
  src,
  size = 'md',
  shape = 'circle',
  decorative = false,
  className,
  classNames,
  ...rest
}: AvatarProps) {
  // 読めなかった src を覚える（src が変われば、自然にもう一度試す）
  const [failedSrc, setFailedSrc] = useState<string | undefined>(undefined)
  const label = name.trim()
  const hidden = decorative || !label
  const knownSize: AvatarSize = size in AVATAR_SIZE ? size : 'md'
  const knownShape: AvatarShape = shape in SHAPE ? shape : 'circle'

  const content = () => {
    if (src && failedSrc !== src)
      return (
        <img
          data-part="image"
          src={src}
          alt=""
          className={cx('jb:size-full jb:object-cover', classNames?.image)}
          onError={() => setFailedSrc(src)}
        />
      )
    const text = initials(name)
    if (text)
      return (
        <span data-part="initials" aria-hidden="true" className={classNames?.initials}>
          {text}
        </span>
      )
    return renderIcon(user, 'jb:size-3/5')
  }

  return (
    <span
      data-jimble="avatar"
      data-part="base"
      role={hidden ? undefined : 'img'}
      aria-label={hidden ? undefined : label}
      aria-hidden={hidden ? true : undefined}
      {...rest}
      className={cx(BASE, AVATAR_SIZE[knownSize], SHAPE[knownShape], classNames?.base, className)}
    >
      {content()}
    </span>
  )
}
