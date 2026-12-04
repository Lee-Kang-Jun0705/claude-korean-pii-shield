// apply: changed·edits 모양이 약속과 같고, 원래 값이 최종 글자에 남지 않는다
import test from 'node:test'
import assert from 'node:assert/strict'
import { PG, seg } from './fixtures/core-helper.mjs'

const RRN = '900101-1234567', PHONE = '010-1234-5678'
const segs = () => [seg('성명: 홍길동 주민번호 ' + RRN + ' 연락처 ' + PHONE + ' 메일 a@b.com', { id: 's1', where: '1쪽' }),
  seg('홍길동 님 감사합니다', { id: 's2', where: '2쪽' }), seg('아무 일도 없는 줄', { id: 's3' })]
const run = (purpose) => { const s = segs(), r = PG.core.scan(s, { purpose }); return { s, r, a: PG.core.apply(s, r, {}) } }

test('모양: changed 는 바뀐 조각만, edits 는 start·end·text·action', () => {
  const { a } = run('outside')
  assert.deepEqual(a.changed.map((c) => c.segId), ['s1', 's2'])
  for (const c of a.changed) for (const e of c.edits) assert.deepEqual(Object.keys(e).sort(), ['action', 'end', 'start', 'text'])
  assert.equal(a.table.version, 1)
  assert.deepEqual(Object.keys(a.counts).sort(), ['check', 'delete', 'keep', 'mask'])
  assert.deepEqual(Object.keys(a.log[0]).sort(), ['action', 'kindLabel', 'tag', 'where'])
})

test('원래 값은 최종 글자에 없고, edits 를 원문에 대면 changed 글자가 된다', () => {
  const { s, a } = run('outside')
  const all = a.changed.map((c) => c.text).join('\n')
  for (const v of [RRN, PHONE, '홍길동', 'a@b.com']) assert.ok(!all.includes(v), v)
  const c = a.changed[0], t = s[0].text
  const re = c.edits.reduce((o, e, i, es) => o + t.slice(i ? es[i - 1].end : 0, e.start) + e.text, '') + t.slice(c.edits.at(-1).end)
  assert.equal(re, c.text)
})

test('꼬리표: 같은 사람은 같은 꼬리표, 딸린 정보는 · 로 잇고, 주민번호는 종류 이름으로 지운다', () => {
  const { a } = run('outside')
  assert.equal(a.changed[0].text, '성명: [사람A] 주민번호 [삭제:주민등록번호] 연락처 [사람A·전화] 메일 [메일1]')
  assert.equal(a.changed[1].text, '[사람A] 님 감사합니다')
})
