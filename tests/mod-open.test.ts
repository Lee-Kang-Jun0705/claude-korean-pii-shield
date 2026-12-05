// 검사 화면 열기 시험: cmux 오른쪽 칸에 탭으로 열고, 이미 있으면 다시 열지 않으며, 밖이면 운영체제 명령을 쓴다
import { expect, mock, test } from 'claude-code/testing'

import { fileUrl, osCommand, pagePath } from '../hooks/open'
import { CMUX, fakeCmux, MINE } from './fake-cmux'

const RUN = { command: 'pii-shield', args: '', origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 } } as const


test('cmux 안에서 세션이 시작되면 현황판이 있는 오른쪽 칸에 탭을 하나 연다', async ($, on) => {
  mock.env(on, { CMUX_BUNDLED_CLI_PATH: CMUX })
  mock.store(on)
  const ran = fakeCmux(on)
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  const opened = ran.filter(a => a[1] === 'new-surface')
  expect(opened.length).toBe(1)
  expect(opened[0]?.slice(0, 6)).toEqual([CMUX, 'new-surface', '--type', 'browser', '--pane', 'pane:2'])
  expect(opened[0]?.[7]).toMatch(/^file:\/\/\/.*\/web\/index\.html#region=kr$/)
  expect(opened[0]?.slice(8)).toEqual(['--focus', 'false'])
})

test('가림막 탭이 이미 있으면 새로 열지 않고, 사람이 부르면 그 탭을 보여 준다', async ($, on) => {
  mock.env(on, { CMUX_BUNDLED_CLI_PATH: CMUX })
  mock.store(on)
  const ran = fakeCmux(on, [MINE])
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  expect(ran.some(a => a[1] === 'new-surface' || a[1] === 'focus-panel')).toBe(false)
  expect((await $.command.run(RUN)).text).toMatch(/열었습니다/)
  expect(ran.filter(a => a[1] === 'focus-panel')).toEqual([[CMUX, 'focus-panel', '--panel', 'surface:10']])
})

test('cmux 밖이면 운영체제의 기본 브라우저로 열고, 윈도우 경로도 주소로 바꾼다', async ($, on) => {
  mock.env(on, {})
  mock.store(on)
  const ran = fakeCmux(on)
  on('session.info', () => ({ value: { platform: 'macos' } as never }))
  expect((await $.command.run(RUN)).text).toMatch(/열었습니다/)
  expect(ran.at(-1)?.[0]).toBe('open')
  expect(pagePath('C:\\툴\\pii-shield\\')).toBe('C:\\툴\\pii-shield\\web\\index.html')
  expect(fileUrl('C:\\툴\\a b\\index.html')).toBe('file:///C:/%ED%88%B4/a%20b/index.html')
  expect(osCommand('windows', 'C:\\a.html')).toEqual(['rundll32', 'url.dll,FileProtocolHandler', 'C:\\a.html'])
})
