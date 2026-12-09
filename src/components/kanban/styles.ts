// カンバンの部品が共有するクラス（公開しない）。完全な文字列リテラルで書く（Tailwind のスキャナが検出できるように）。

/** 「ここに移動」の受け口（カードの前と、列の末尾で使う） */
export const MOVE_TARGET =
  'jb:block jb:w-full jb:rounded-md jb:border jb:border-dashed jb:border-line-control jb:bg-surface jb:px-3 jb:py-1.5 ' +
  'jb:text-center jb:text-sm jb:font-medium jb:text-fg-accent jb:cursor-pointer jb:hover:bg-surface-accent ' +
  'jb:outline jb:outline-1 jb:outline-transparent jb:focus-visible:outline-2 jb:focus-visible:outline-focus'

/** ドラッグ中の挿入位置の線。強制色モードでは背景色が消えるので、選択色(Highlight)で塗る */
export const DROP_INDICATOR =
  'jb:h-0.5 jb:rounded-full jb:bg-focus jb:forced-colors:forced-color-adjust-none jb:forced-colors:bg-[Highlight]'
