// 시험용 cmux 흉내: 왼쪽 칸은 터미널, 오른쪽 칸(pane:2)에는 현황판 브라우저 탭. 실행한 명령은 돌려준 목록에 남는다.
import type { On } from 'claude-code'

export const CMUX = '/Apps/cmux/bin/cmux'
export const MINE = { ref: 'surface:10', title: '개인정보 가림막', type: 'browser' }
const out = (stdout = '') => ({ value: { exitCode: 0, stdout, stderr: '', isStdoutTruncated: false, isStderrTruncated: false } })

export function fakeCmux(on: On, extra: object[] = []): string[][] {
  const ran: string[][] = []
  on('process.run', (_, e) => {
    ran.push([...e.argv])
    if (e.argv[1] === 'list-panes') return out(JSON.stringify({ panes: [{ ref: 'pane:1' }, { ref: 'pane:2' }] }))
    if (e.argv[1] !== 'list-pane-surfaces') return out()
    const right = [{ ref: 'surface:9', title: '현황판', type: 'browser' }, ...extra]
    return out(JSON.stringify({ surfaces: e.argv[3] === 'pane:2' ? right : [{ ref: 'surface:1', title: 'cc', type: 'terminal' }] }))
  })
  on('command.register', () => ({ value: { command: 'pii-shield' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  return ran
}
