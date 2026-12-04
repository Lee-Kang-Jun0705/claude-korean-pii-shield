// apply: 빨강의 기록·개수, 안에서 쓰기, 문서가 바뀐 경우
import test from 'node:test'
import assert from 'node:assert/strict'
import { PG, seg } from './fixtures/core-helper.mjs'

const RRN = '900101-1234567', PHONE = '010-1234-5678'
const segs = () => [seg('성명: 홍길동 주민번호 ' + RRN + ' 연락처 ' + PHONE + ' 메일 a@b.com', { id: 's1', where: '1쪽' }),
  seg('홍길동 님 감사합니다', { id: 's2', where: '2쪽' }), seg('아무 일도 없는 줄', { id: 's3' })]
const run = (purpose) => { const s = segs(), r = PG.core.scan(s, { purpose }); return { s, r, a: PG.core.apply(s, r, {}) } }

test('빨강은 table 과 log 에 원래 값을 남기지 않고, 개수를 센다', () => {
  const { a } = run('outside')
  assert.ok(!JSON.stringify(a.log).includes(RRN))
  assert.ok(!a.table.entries.some((e) => e.original === RRN))
  assert.equal(a.counts.delete, 1)
  assert.equal(a.counts.mask, 4)
})

test('안에서 쓰기는 노랑을 그대로 두고 빨강만 지운다', () => {
  const { a } = run('inside')
  assert.equal(a.changed.length, 1)
  assert.equal(a.changed[0].text, '성명: 홍길동 주민번호 [삭제:주민등록번호] 연락처 ' + PHONE + ' 메일 a@b.com')
  assert.equal(a.counts.keep, 4)
})

test('찾은 뒤 문서가 바뀌었으면 다시 찾으라는 오류를 던진다', () => {
  const { s, r } = run('outside')
  s[0].text = '다른 글' + s[0].text
  assert.throws(() => PG.core.apply(s, r, {}), /다시 찾아/)
})
