// cmux 안에서 검사 화면 열기: 오른쪽 브라우저 칸에 탭으로 연다. 이미 열린 탭이 있으면 새로 열지 않는다.
import type { EngineInterface } from 'claude-code'

const TITLE = '개인정보 가림막'
type Surface = { ref: string; title: string; type: string }
type Pane = { ref: string; surfaces: Surface[] }

async function ask<T>($: EngineInterface, cmux: string, args: string[]): Promise<T | undefined> {
  const ran = await $.process.run([cmux, ...args, '--json'], { timeoutMs: 8000 })
  if (ran.exitCode !== 0) return undefined
  try {
    return JSON.parse(ran.stdout) as T
  } catch {
    return undefined
  }
}

// 이 작업 공간의 칸과, 칸마다 들어 있는 탭
async function panes($: EngineInterface, cmux: string): Promise<Pane[]> {
  const list = await ask<{ panes: { ref: string }[] }>($, cmux, ['list-panes'])
  const out: Pane[] = []
  for (const pane of list?.panes ?? []) {
    const inside = await ask<{ surfaces: Surface[] }>($, cmux, ['list-pane-surfaces', '--pane', pane.ref])
    out.push({ ref: pane.ref, surfaces: inside?.surfaces ?? [] })
  }
  return out
}

// cmux 밖이면 false. byPerson(사람이 열어 달라고 함)일 때만 이미 있는 탭을 앞으로 보여 준다.
export async function openInCmux($: EngineInterface, url: string, byPerson: boolean): Promise<boolean> {
  const cmux = await $.env.get('CMUX_BUNDLED_CLI_PATH')
  if (!cmux) return false
  const all = await panes($, cmux)
  const mine = all.flatMap(pane => pane.surfaces).find(s => s.type === 'browser' && s.title === TITLE)
  if (mine) {
    if (byPerson) await $.process.run([cmux, 'focus-panel', '--panel', mine.ref], { timeoutMs: 8000 })
    return true
  }
  const host = all.find(pane => pane.surfaces.some(s => s.type === 'browser'))
  const args = host
    ? ['new-surface', '--type', 'browser', '--pane', host.ref, '--url', url, '--focus', 'false']
    : ['browser', 'open', url, '--focus', 'false']
  return (await $.process.run([cmux, ...args], { timeoutMs: 15000 })).exitCode === 0
}
