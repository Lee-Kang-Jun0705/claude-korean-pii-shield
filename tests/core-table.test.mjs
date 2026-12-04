// 같은 사람·같은 표 이어 쓰기(opts.table): 같은 값은 같은 꼬리표, 새 사람은 다음 글자(Z 다음은 AA)
import test from 'node:test'
import assert from 'node:assert/strict'
import { PG, seg } from './fixtures/core-helper.mjs'

const go = (texts, table) => {
  const s = texts.map((t, i) => seg(t, { id: 's' + i })), r = PG.core.scan(s, { purpose: 'outside', table })
  return PG.core.apply(s, r, { table })
}

test('두 번째 문서에서도 같은 사람·같은 전화는 같은 꼬리표다', () => {
  const a1 = go(['성명: 홍길동 연락처 010-1234-5678'])
  const a2 = go(['홍길동 님은 010-1234-5678 로, 새 담당 이서연 과장 010-9999-0000'], a1.table)
  assert.equal(a1.changed[0].text, '성명: [사람A] 연락처 [사람A·전화]')
  assert.equal(a2.changed[0].text, '[사람A] 님은 [사람A·전화] 로, 새 담당 [담당자A] 과장 [담당자A·전화]')
  assert.deepEqual(a2.table.entries.slice(0, a1.table.entries.length), a1.table.entries)
})

test('새 값은 새 꼬리표, 같은 값은 처음 꼬리표 그대로, 표가 없으면 처음부터 센다', () => {
  const a = go(['이서연 과장 메일 a@b.com'])
  assert.equal(go(['박민준 과장 메일 c@d.com'], a.table).changed[0].text, '[직원B] 과장 메일 [직원B·메일]')
  assert.equal(go(['박민준 과장 메일 a@b.com'], a.table).changed[0].text, '[직원B] 과장 메일 [직원A·메일]')
  assert.equal(go(['박민준 과장 메일 c@d.com']).changed[0].text, '[직원A] 과장 메일 [직원A·메일]')
})

test('사람이 스물일곱 명이면 꼬리표가 Z 다음 AA 로 이어진다', () => {
  const sur = '김이박최정강조윤장', giv = ['민서', '서준', '지우']
  const names = sur.split('').flatMap((s) => giv.map((g) => s + g))
  const a = go(names.map((n) => n + ' 과장 출석'))
  const tags = a.table.entries.map((e) => e.tag)
  assert.equal(tags.length, 27)
  assert.deepEqual([tags[0], tags[25], tags[26]], ['[직원A]', '[직원Z]', '[직원AA]'])
})

test('표의 모양: version 1 과 entries[{tag,kind,original,person}]', () => {
  const a = go(['성명: 홍길동 연락처 010-1234-5678'])
  assert.deepEqual(a.table.entries.map((e) => [e.tag, e.kind, e.original, e.person]),
    [['[사람A]', 'name', '홍길동', '사람A'], ['[사람A·전화]', 'phone', '010-1234-5678', '사람A']])
})
