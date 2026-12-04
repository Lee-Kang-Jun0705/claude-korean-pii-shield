// restoreText·restoreSegments: 대응표로 꼬리표를 원래 값으로 되돌린다(지운 것은 되돌릴 수 없다)
import test from 'node:test'
import assert from 'node:assert/strict'
import { PG, seg } from './fixtures/core-helper.mjs'

const ORIG = '성명: 홍길동 연락처 010-1234-5678 메일 a@b.com 그리고 홍길동 님'
const mk = () => {
  const s = [seg(ORIG, { id: 'a' })], r = PG.core.scan(s, { purpose: 'outside' })
  return PG.core.apply(s, r, {})
}

test('가린 글을 되돌리면 원문과 같다(왕복)', () => {
  const a = mk()
  assert.notEqual(a.changed[0].text, ORIG)
  assert.deepEqual(PG.core.restoreText(a.changed[0].text, a.table), { text: ORIG, count: 4 })
})

test('[삭제:…] 꼬리표와 표에 없는 꼬리표는 그대로 둔다', () => {
  const a = mk()
  const t = '[삭제:주민등록번호] 와 [사람A] 와 [사람Z] 와 [없는말]'
  assert.equal(PG.core.restoreText(t, a.table).text, '[삭제:주민등록번호] 와 홍길동 와 [사람Z] 와 [없는말]')
})

test('restoreSegments 는 바뀐 조각만 {segId, text, edits(action mask)} 로 돌려준다', () => {
  const a = mk()
  const back = PG.core.restoreSegments([seg(a.changed[0].text, { id: 'a' }), seg('꼬리표 없음', { id: 'b' })], a.table)
  assert.equal(back.length, 1)
  assert.equal(back[0].segId, 'a')
  assert.equal(back[0].text, ORIG)
  assert.ok(back[0].edits.every((e) => e.action === 'mask' && typeof e.start === 'number'))
  assert.deepEqual(back[0].edits.map((e) => e.text), ['홍길동', '010-1234-5678', 'a@b.com', '홍길동'])
})

test('표가 비어 있거나 없어도 오류 없이 그대로 돌려준다', () => {
  assert.deepEqual(PG.core.restoreText('[사람A]', null), { text: '[사람A]', count: 0 })
  assert.deepEqual(PG.core.restoreText('[사람A]', { version: 1, entries: [] }), { text: '[사람A]', count: 0 })
})
