// 검사 화면 열기: cmux 안이면 오른쪽 브라우저 칸의 탭으로, 아니면 운영체제의 기본 브라우저로 연다.
import type { EngineInterface } from 'claude-code'

import { openInCmux } from './cmux'
import { getRegion } from './region'

// 검사 화면 파일의 경로 (윈도우면 역빗금으로 잇는다)
export function pagePath(root: string): string {
  const sep = root.includes('\\') ? '\\' : '/'
  return [root.replace(/[\\/]+$/, ''), 'web', 'index.html'].join(sep)
}

// 파일 경로 → 브라우저가 여는 file:// 주소 (윈도우의 C:\ 경로도 바꾼다)
export function fileUrl(path: string): string {
  const safe = encodeURI(path.replace(/\\/g, '/')).replace(/#/g, '%23').replace(/\?/g, '%3F')
  return `file://${safe.startsWith('/') ? '' : '/'}${safe}`
}

// 운영체제마다 파일을 기본 브라우저로 여는 명령
export function osCommand(platform: string | undefined, path: string): string[] {
  if (platform === 'windows') return ['rundll32', 'url.dll,FileProtocolHandler', path]
  if (platform === 'macos') return ['open', path]
  return ['xdg-open', path]
}

// byPerson: 사람이 단추나 명령으로 열었는지. 세션이 시작될 때 스스로 여는 것은 cmux 안에서만 한다.
export async function openScreen($: EngineInterface, byPerson: boolean): Promise<boolean> {
  const path = pagePath($.plugin.root)
  try {
    // 주소 끝의 #region= 으로 고른 나라를 화면에 넘긴다(기본 브라우저로 여는 길은 파일 경로라 넘기지 못한다)
    if (await openInCmux($, `${fileUrl(path)}#region=${await getRegion($)}`, byPerson)) return true
    if (!byPerson) return false
    const { platform } = await $.session.info()
    return (await $.process.run(osCommand(platform, path), { timeoutMs: 15000 })).exitCode === 0
  } catch (err: unknown) {
    $.ui.log(`pii-shield: 화면 열기 오류: ${String(err).slice(0, 160)}`, { to: 'debug' })
    return false
  }
}
