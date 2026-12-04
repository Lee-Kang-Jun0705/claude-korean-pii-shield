import test from 'node:test'
import assert from 'node:assert/strict'
import { load } from './load.mjs'

const { pdf } = load('base', 'pdf')
// 한 줄 "연락처 010-0000-1234": 한 조각, 글자 크기 14, x 72 부터 폭 165.2
const text = '연락처 010-0000-1234'
const runs = [{ start: 0, end: text.length, x: 72, y: 700, w: 165.2, h: 14 }]
const edit = { start: 4, end: 17, text: '[삭제:전화번호]', action: 'delete' }

test('가림 칸은 바꾼 글자 범위를 덮고, 앞 글자(연락처)는 거의 건드리지 않는다', () => {
  const [r] = pdf.coverRects(runs, text, [edit])
  assert.equal(r.action, 'delete')
  assert.equal(r.label, '[삭제:전화번호]')
  assert.ok(r.x1 > 72 + 40 && r.x1 < 118.5, '왼쪽 ' + r.x1)
  assert.ok(r.x2 > 237.2 && r.x2 < 250, '오른쪽 ' + r.x2)
  assert.ok(r.y1 < 700 && r.y2 > 700 + 14 * 0.9, '위아래가 글자를 넉넉히 덮는다')
})

test('여러 조각에 걸친 범위는 한 칸으로 합치고, 어느 조각도 겹치지 않는 범위는 칸이 없다', () => {
  const two = [{ start: 0, end: 3, x: 72, y: 700, w: 42, h: 14 }, { start: 4, end: 9, x: 128, y: 700, w: 70, h: 14 }]
  const [r] = pdf.coverRects(two, '연락처 01012', [{ start: 1, end: 7, text: 'x', action: 'mask' }])
  assert.ok(r.x1 < 100 && r.x2 > 160)
  assert.deepEqual(pdf.coverRects(two, '연락처 01012', [{ start: 3, end: 4, text: 'x', action: 'mask' }]), [])
})

test('글자 폭 비율: 한글 > 숫자 > 좁은 글자', () => {
  assert.ok(pdf.weight('가') > pdf.weight('0'))
  assert.ok(pdf.weight('0') > pdf.weight('i'))
})
