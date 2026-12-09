// 手元から npm publish する前の確認（prepublishOnly の最初に呼ぶ）。
//   - master にいて、コミットしていない変更がない（公開する中身が、リポジトリの master と同じになる）
//   - origin/master と同じコミットにいる（リリース PR のマージを取り込み忘れていない）
//   - package.json の版が、まだ npm に無い
// 実行: node scripts/check-release.ts
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const RELEASE_BRANCH = 'master'
const root = resolve(import.meta.dirname, '..')
const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8')) as { name: string; version: string }

const git = (...args: string[]) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim()

/** 公開してよい状態でなければ、理由の一覧を返す */
function problems(): string[] {
  const found: string[] = []
  const branch = git('branch', '--show-current')
  if (branch !== RELEASE_BRANCH) found.push(`${RELEASE_BRANCH} ブランチで実行してください（いまは ${branch || '(detached)'}）`)
  if (git('status', '--porcelain')) found.push('コミットしていない変更があります（git status を確認してください）')
  git('fetch', '--quiet', 'origin', RELEASE_BRANCH)
  if (git('rev-parse', 'HEAD') !== git('rev-parse', `origin/${RELEASE_BRANCH}`)) {
    found.push(`origin/${RELEASE_BRANCH} と違うコミットにいます（git pull / git push を確認してください）`)
  }
  if (publishedVersions().includes(pkg.version)) {
    found.push(`${pkg.name}@${pkg.version} は公開済みです（リリース PR をマージして git pull したか確認してください）`)
  }
  return found
}

function publishedVersions(): string[] {
  try {
    const out = execFileSync('npm', ['view', pkg.name, 'versions', '--json'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
    const parsed: unknown = JSON.parse(out)
    return Array.isArray(parsed) ? parsed.map(String) : [String(parsed)]
  } catch (e) {
    // まだ 1 度も公開していない（404）ときだけ空とみなす。通信の失敗などは止める
    if (String((e as { stderr?: string }).stderr ?? '').includes('E404')) return []
    throw new Error(`npm view に失敗しました: ${(e as Error).message}`, { cause: e })
  }
}

const found = problems()
if (found.length) {
  console.error(`公開を中止しました:\n${found.map((p) => `  - ${p}`).join('\n')}`)
  process.exit(1)
}
console.log(`${pkg.name}@${pkg.version} を公開できます`)
