import test from 'node:test'
import assert from 'node:assert/strict'
import { load } from './load.mjs'

const { pdf } = load('base', 'pdf')
const it = (str, x, y, w, h = 14) => ({ str, x, y, w, h })

test('기준선이 비슷한 글자 조각은 왼쪽부터 한 줄로 묶고, 위에서 아래로 나열한다', () => {
  const lines = pdf.groupLines([it('010-0000-1234', 128, 700.4, 182), it('연락처', 72, 700, 42), it('주소', 72, 672, 28)])
  assert.deepEqual(lines.map((l) => l.text), ['연락처 010-0000-1234', '주소'])
  assert.deepEqual(lines[0].runs.map((r) => [r.start, r.end]), [[0, 3], [4, 17]])
})

test('붙어 있는 조각 사이에는 공백을 넣지 않고, 빈 조각과 공백뿐인 줄은 버린다', () => {
  const lines = pdf.groupLines([it('홍길', 72, 700, 28), it('동', 100, 700, 14), it('', 72, 700, 0), it('  ', 72, 650, 10)])
  assert.deepEqual(lines.map((l) => l.text), ['홍길동'])
})

test('글자가 하나도 없으면 줄이 없다 (스캔본)', () => {
  assert.deepEqual(pdf.groupLines([]), [])
  assert.deepEqual(pdf.groupLines([it('', 0, 0, 0)]), [])
})

test('줄바꿈: 영문은 낱말 사이, 한글은 아무 글자 사이에서 끊고, 빈 글은 빈 줄 하나', () => {
  const m = (t) => Array.from(t).length * 10
  assert.deepEqual(pdf.wrap('hello big world', m, 100), ['hello big', 'world'])
  assert.deepEqual(pdf.wrap('가나다라마바사아자차카', m, 50), ['가나다라마', '바사아자차', '카'])
  assert.deepEqual(pdf.wrap('', m, 50), [''])
})
