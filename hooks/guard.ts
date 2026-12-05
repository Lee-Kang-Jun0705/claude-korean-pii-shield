// 지킴이: 대응표 파일을 AI 가 열지 못하게 막고, 주민등록번호·카드번호가 AI 로 넘어가지 않게 한다.
import type { EngineInterface, On } from 'claude-code'

import { kinds, maskRed } from './mask'
import { findRed } from './red'
import { getRegion } from './region'

const NAME = '개인정보 가림막'
const MARKS = ['[내보내기금지]', '.대응표.']
const READS = ['Read', 'Bash', 'PowerShell', 'Grep', 'REPL']
// 판마다 도구 이름이 달라 정규식으로 맞춘다 (REPL 은 Code Mode, PowerShell 은 윈도우에서 명령을 돌리는 도구)
const TOOLS = /^(Read|Edit|Write|NotebookEdit|Bash|PowerShell|Grep|Glob|REPL)$/
const NO_TABLE = `${NAME}: 대응표 파일은 AI 가 열 수 없습니다. 이름을 되살리려면 /pii-shield 검사 화면의 이름 되살리기를 쓰세요.`
const HOW = '사용자에게 /pii-shield 검사 화면에서 가린 사본을 만들어 그 파일을 쓰라고 안내하세요.'
const BROKE = `${NAME}: 지킴이 검사가 오류로 멈춰 안전을 위해 막았습니다. 급하면 /pii-shield 끄기 로 잠시 끌 수 있습니다.`

export async function isGuardOn($: EngineInterface): Promise<boolean> {
  return (await $.store.get('guard')) !== 'off'
}

export function registerGuard(on: On): void {
  on('tool.call', { tool: TOOLS }, async ($, e, next) => {
    if (!(await isGuardOn($))) return next(e)
    const input = e as unknown as Record<string, unknown>
    const fields = [input.file_path, input.notebook_path, input.command, input.path, input.pattern, input.code]
    const target = fields.filter(v => typeof v === 'string').join('\n')
    if (MARKS.some(mark => target.includes(mark))) return { deny: NO_TABLE }
    const ran = await next(e)
    if (!READS.includes(e.tool) || ran.deny !== undefined || typeof ran.text !== 'string') return ran
    // 결과에 위험한 번호가 있으면 그 결과를 AI 에게 넘기지 않는다.
    const hits = findRed(ran.text, true, await getRegion($))
    if (!hits.length) return ran
    $.ui.toast(`${NAME}: ${kinds(hits)} ${hits.length}곳이 있어 AI 에게 넘기지 않았습니다`)
    return { deny: `${NAME}: 결과에 ${kinds(hits)}(으)로 보이는 값이 ${hits.length}곳 있어 넘기지 않았습니다. ${HOW}` }
  }).catch(($, e, next) => (next.called && !READS.includes(e.tool) ? next(e) : { deny: BROKE }))

  // 사람이 친 글에 위험한 번호가 있으면 꼬리표로 바꿔서 보낸다.
  on('prompt.submit', async ($, e, next) => {
    if (e.command || !(await isGuardOn($))) return next(e)
    const masked = maskRed(e.text, await getRegion($))
    if (!masked.hits.length) return next(e)
    $.ui.toast(`${NAME}: ${kinds(masked.hits)} ${masked.hits.length}곳을 지우고 보냈습니다`)
    return next({ ...e, text: masked.text })
  }).catch(($, e, next) => (next.called ? next(e) : { drop: BROKE }))
}
