// 나라 고르기 시험: /pii-shield 나라 명령, 고른 나라에 따라 지킴이가 막는 번호, 검사 화면 주소에 붙는 나라
import { expect, mock, test } from 'claude-code/testing'

import { findRed } from '../hooks/red'
import { CMUX, fakeCmux } from './fake-cmux'

const RUN = { command: 'pii-shield', origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 } } as const
const SAY = { wait: false, origin: { kind: 'composer' } } as const
// 시험용 번호는 검사 숫자를 계산해 만든다(지어낸 번호)
function cnId(p: string): string {
  return p + '10X98765432'[[7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2].reduce((a, x, i) => a + x * Number(p[i]), 0) % 11]
}
function myNum(p: string): string {
  let s = 0; for (let n = 1; n <= 11; n++) s += Number(p[11 - n]) * (n <= 6 ? n + 1 : n - 5)
  return p + (s % 11 <= 1 ? 0 : 11 - (s % 11))
}
const CN = cnId('11010519900307123'), MY = myNum('12345678901')
const MY_SPLIT = `${MY.slice(0, 4)} ${MY.slice(4, 8)} ${MY.slice(8)}`, SSN = '212-45-6789'

test('중국 신분증번호는 늘, 사회보장번호는 미국, 마이넘버는 일본에서만 막는다', async () => {
  expect(findRed(`번호 ${CN}`, true).map(h => h.label)).toEqual(['중국 신분증번호'])
  expect(findRed(`SSN ${SSN}`, true)).toEqual([])
  expect(findRed(`SSN ${SSN}`, true, 'us').map(h => h.label)).toEqual(['미국 사회보장번호'])
  expect(findRed(`番号 ${MY_SPLIT}`, true, 'jp').map(h => h.label)).toEqual(['일본 개인번호'])
  expect(findRed(`番号 ${MY}`, true, 'jp')).toEqual([])
  expect(findRed(`番号 ${MY}`, false, 'jp').length).toBe(1)
  expect(findRed(`番号 ${MY_SPLIT}`, true)).toEqual([])
})

test('/pii-shield 나라 로 바꾸면 사람이 친 글에서도 그 나라 번호를 지운다', async ($, on) => {
  mock.store(on)
  const seen: string[] = []
  on('prompt.submit', (_, e) => { seen.push(e.text); return { text: e.text } })
  expect((await $.command.run({ ...RUN, args: '나라' })).text).toMatch(/지금 나라: 한국/)
  await $.prompt.submit({ text: `SSN ${SSN}`, ...SAY })
  expect(seen.at(-1)).toBe(`SSN ${SSN}`)
  // 바꾼 뒤에는 그 나라 말로 알린다(미국 → 영어)
  expect((await $.command.run({ ...RUN, args: '나라 미국' })).text).toMatch(/now United States, California/)
  await $.prompt.submit({ text: `SSN ${SSN}`, ...SAY })
  expect(seen.at(-1)).toBe('SSN [deleted:US Social Security number]')
  expect((await $.command.run({ ...RUN, args: '나라 화성' })).text).toMatch(/unknown country: 화성/)
})

test('cmux 탭 주소 끝에 고른 나라가 붙는다', async ($, on) => {
  mock.env(on, { CMUX_BUNDLED_CLI_PATH: CMUX })
  mock.store(on, { region: 'jp' })
  const ran = fakeCmux(on)
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  expect(ran.find(a => a[1] === 'new-surface')?.[7]).toMatch(/\/web\/index\.html#region=jp$/)
})
