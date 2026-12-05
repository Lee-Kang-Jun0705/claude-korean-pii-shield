// 지킴이: 대응표 파일을 AI 가 열지 못하게 막고, 주민등록번호·카드번호가 AI 로 넘어가지 않게 한다. 안내 글은 고른 나라의 말로 나온다.
import type { EngineInterface, On } from 'claude-code'

import { lang, langOf, msg } from './i18n'
import { kinds, maskRed } from './mask'
import { findRed } from './red'
import { getRegion } from './region'

// 대응표 파일 이름 표시: 화면 말(한국어·영어·일본어·중국어)마다 다르다
const MARKS = ['[내보내기금지]', '.대응표.', '[DO NOT SHARE]', '.tagmap.', '[持出禁止]', '.対応表.', '[禁止外传]', '.对照表.']
const READS = ['Read', 'Bash', 'PowerShell', 'Grep', 'REPL']
// 판마다 도구 이름이 달라 정규식으로 맞춘다 (REPL 은 Code Mode, PowerShell 은 윈도우에서 명령을 돌리는 도구)
const TOOLS = /^(Read|Edit|Write|NotebookEdit|Bash|PowerShell|Grep|Glob|REPL)$/

export async function isGuardOn($: EngineInterface): Promise<boolean> {
  return (await $.store.get('guard')) !== 'off'
}

export function registerGuard(on: On): void {
  on('tool.call', { tool: TOOLS }, async ($, e, next) => {
    if (!(await isGuardOn($))) return next(e)
    const region = await getRegion($)
    const input = e as unknown as Record<string, unknown>
    const fields = [input.file_path, input.notebook_path, input.command, input.path, input.pattern, input.code]
    const target = fields.filter(v => typeof v === 'string').join('\n')
    const seen = target.normalize('NFC').toLowerCase()   // 맥 파일 이름의 풀어 쓴 한글·대소문자를 같게 본다
    if (MARKS.some(mark => seen.includes(mark.toLowerCase()))) return { deny: msg(langOf(region), 'noTable') }
    const ran = await next(e)
    if (!READS.includes(e.tool) || ran.deny !== undefined || typeof ran.text !== 'string') return ran
    // 결과에 위험한 번호가 있으면 그 결과를 AI 에게 넘기지 않는다.
    const hits = findRed(ran.text, true, region)
    if (!hits.length) return ran
    const vars = { kinds: kinds(hits, langOf(region)), n: hits.length }
    $.ui.toast(msg(langOf(region), 'toastBlock', vars))
    return { deny: msg(langOf(region), 'denyBlock', vars) }
  }).catch(async ($, e, next) => (next.called && !READS.includes(e.tool) ? next(e) : { deny: msg(await lang($), 'broke') }))

  // 사람이 친 글에 위험한 번호가 있으면 꼬리표로 바꿔서 보낸다.
  on('prompt.submit', async ($, e, next) => {
    if (e.command || !(await isGuardOn($))) return next(e)
    const region = await getRegion($)
    const masked = maskRed(e.text, region)
    if (!masked.hits.length) return next(e)
    const vars = { kinds: kinds(masked.hits, langOf(region)), n: masked.hits.length }
    $.ui.toast(msg(langOf(region), 'toastMask', vars))
    return next({ ...e, text: masked.text })
  }).catch(async ($, e, next) => (next.called ? next(e) : { drop: msg(await lang($), 'broke') }))
}
