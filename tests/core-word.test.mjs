// 직접 더한 낱말(addWord): 모든 곳을 노랑 바꿈으로 더하되 빨강은 건드리지 않는다
import test from 'node:test'
import assert from 'node:assert/strict'
import { PG, seg } from './fixtures/core-helper.mjs'

const segs = [seg('사내 비밀하늘 프로젝트와 비밀하늘 일정', { id: 'a' }), seg('주민번호 900101-1234567', { id: 'b' })]

test('낱말이 나오는 모든 곳을 custom 으로 더한다', () => {
  const r = PG.core.addWord(segs, PG.core.scan(segs), '비밀하늘')
  const ws = r.findings.filter((f) => f.kind === 'custom')
  assert.deepEqual(ws.map((f) => [f.segId, f.start, f.text]), [['a', 3, '비밀하늘'], ['a', 14, '비밀하늘']])
  assert.ok(ws.every((f) => f.level === 'yellow' && f.action === 'mask' && f.sure === true))
})

test('scan 의 words 옵션도 같고, 꼬리표는 [낱말1] 이다', () => {
  const r = PG.core.scan(segs, { words: ['비밀하늘'] })
  assert.equal(r.findings.filter((f) => f.kind === 'custom').length, 2)
  const a = PG.core.apply(segs, r, {})
  assert.ok(a.changed[0].text.startsWith('사내 [낱말1] 프로젝트와 [낱말1]'), a.changed[0].text)
})

test('이미 찾은 빨강과 겹치는 낱말은 건드리지 않는다', () => {
  const r = PG.core.addWord(segs, PG.core.scan(segs), '1234567')
  assert.equal(r.findings.filter((f) => f.kind === 'custom').length, 0)
  assert.equal(r.findings.find((f) => f.kind === 'rrn').action, 'delete')
})

test('이미 같은 범위의 노랑이 있으면 새로 더하지 않고 확실한 바꿈으로 올린다', () => {
  const s = [seg('성명: 홍길동')]
  const r = PG.core.addWord(s, PG.core.scan(s, { purpose: 'inside' }), '홍길동')
  assert.deepEqual(r.findings.map((f) => [f.kind, f.action]), [['name', 'mask']])
})

test('빈 낱말은 아무것도 더하지 않는다', () => {
  assert.equal(PG.core.addWord(segs, PG.core.scan(segs), '  ').findings.length, 1)
})
