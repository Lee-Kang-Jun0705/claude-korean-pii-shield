// 지킴이 시험: 위험한 번호 찾기, 사람이 친 글 바꾸기, 대응표 막기, 끄기·켜기
import { expect, mock, test } from 'claude-code/testing'

import { findRed } from '../hooks/red'

// 시험용 가짜 번호: 끝자리만 맞춘 주민등록번호와 카드사 시험 번호
const RRN = '900101-1234568'
const CARD = '4242-4242-4242-4242'
const SAY = { wait: false, origin: { kind: 'composer' } } as const
const RUN = { origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 } } as const

test('엄격 검사는 끝자리가 맞는 번호만, 느슨한 검사는 붙임표로 나눈 번호도 잡는다', async () => {
  expect(findRed(`주민 ${RRN}`, true).map(h => h.label)).toEqual(['주민등록번호'])
  expect(findRed('주민 900101-1234567', true)).toEqual([])
  expect(findRed('주민 900101-1234567', false).length).toBe(1)
  expect(findRed('외국인 900101-5234567', false).map(h => h.label)).toEqual(['외국인등록번호'])
  expect(findRed('전화 010-1234-5678, 날짜 20261204, 주문 9001011234567', false)).toEqual([])
  expect(findRed(`카드 ${CARD}`, true).map(h => h.label)).toEqual(['카드번호'])
  expect(findRed('카드 4242-4242-4242-4243', true)).toEqual([])
})

test('사람이 친 글의 번호는 꼬리표로 바뀌어 들어가고, 끄면 그대로 들어간다', async ($, on) => {
  mock.store(on)
  const seen: string[] = []
  on('prompt.submit', (_, e) => {
    seen.push(e.text)
    return { text: e.text }
  })
  await $.prompt.submit({ text: `고객 ${RRN}, 카드 ${CARD} 확인`, ...SAY })
  expect(seen[0]).toBe('고객 [삭제:주민등록번호], 카드 [삭제:카드번호] 확인')
  const off = await $.command.run({ command: 'pii-shield', args: '끄기', ...RUN })
  expect(off.text).toMatch(/껐습니다/)
  await $.prompt.submit({ text: `고객 ${RRN}`, ...SAY })
  expect(seen[1]).toBe(`고객 ${RRN}`)
  await $.command.run({ command: 'pii-shield', args: '켜기', ...RUN })
  await $.prompt.submit({ text: `고객 ${RRN}`, ...SAY })
  expect(seen[2]).toBe('고객 [삭제:주민등록번호]')
})

test('대응표 파일은 열지 못하고, 결과에 번호가 있으면 AI 에게 넘기지 않는다', async ($, on) => {
  mock.store(on)
  on('tool.call', (_, e) => ({ result: {} as never, text: e.tool === 'Bash' ? `이름 ${RRN}` : '내용' }))
  expect((await $.tool.call({ tool: 'Read', file_path: '/a/고객.대응표.json' })).deny).toMatch(/대응표/)
  expect((await $.tool.call({ tool: 'Bash', command: 'cat "/a/[내보내기금지] 표.json"' })).deny).toMatch(/대응표/)
  expect((await $.tool.call({ tool: 'Read', file_path: '/a/' + '.\uB300\uC751\uD45C.'.normalize('NFD') + 'json' })).deny).toMatch(/대응표/)
  expect((await $.tool.call({ tool: 'Read', file_path: '/a/x.TAG' + 'MAP.json' })).deny).toMatch(/대응표/)
  expect((await $.tool.call({ tool: 'Bash', command: 'cat a.txt' })).deny).toMatch(/주민등록번호/)
  expect((await $.tool.call({ tool: 'Read', file_path: '/a/b.txt' })).text).toBe('내용')
})
