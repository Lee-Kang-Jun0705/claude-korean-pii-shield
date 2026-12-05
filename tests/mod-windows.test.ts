// 윈도우 모의 시험: PowerShell 도구·역빗금 경로의 대응표 막기와, cmux 밖에서 기본 브라우저로 열기
import { expect, mock, test } from 'claude-code/testing'

import { fakeCmux } from './fake-cmux'

const RRN = '900101-1234568'
const RUN = { command: 'pii-shield', args: '', origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 } } as const

test('윈도우: PowerShell 로 대응표를 열지 못하고, 결과에 번호가 있으면 넘기지 않는다', async ($, on) => {
  mock.store(on)
  on('tool.call', (_, e) => ({ result: {} as never, text: (e.tool as string) === 'PowerShell' ? `이름 ${RRN}` : '내용' }))
  const ps = (command: string) => $.tool.call({ tool: 'PowerShell', command } as never)
  expect((await ps('Get-Content "C:\\a\\[내보내기금지] 표.json"')).deny).toMatch(/대응표/)
  expect((await ps('Get-Content C:\\a\\b.txt')).deny).toMatch(/주민등록번호/)
  expect((await $.tool.call({ tool: 'Read', file_path: 'C:\\a\\고객.대응표.json' })).deny).toMatch(/대응표/)
  expect((await $.tool.call({ tool: 'Read', file_path: 'C:\\a\\b.txt' })).text).toBe('내용')
})

test('윈도우의 cmux 밖이면 rundll32 로 기본 브라우저를 연다', async ($, on) => {
  mock.env(on, {})
  mock.store(on)
  const ran = fakeCmux(on)
  on('session.info', () => ({ value: { platform: 'windows' } as never }))
  expect((await $.command.run(RUN)).text).toMatch(/열었습니다/)
  expect(ran.at(-1)?.slice(0, 2)).toEqual(['rundll32', 'url.dll,FileProtocolHandler'])
})
