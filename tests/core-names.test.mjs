// 이름 찾기와 사람 묶기: 앞 낱말·직함·같은 이름 전체 문서·같은 행·바로 뒤 전화·역할
import test from 'node:test'
import assert from 'node:assert/strict'
import { PG, seg, find } from './fixtures/core-helper.mjs'

const names = (text) => find(text).filter((f) => f.kind === 'name').map((f) => f.text)

test('앞 낱말·직함이 있으면 확실한 이름이고 조사·직함은 뺀다', () => {
  assert.deepEqual(names('성명: 홍길동'), ['홍길동'])
  assert.deepEqual(names('김철수 과장은 오늘 쉰다'), ['김철수'])
  assert.deepEqual(names('남궁민수 대리와 황보라 과장'), ['남궁민수', '황보라'])
  assert.equal(find('김철수 과장은 오늘 쉰다')[0].sure, true)
})

test('성씨로 시작하는 세 글자가 홀로 있으면 확실하지 않은 후보다', () => {
  const f = find('어제 박진우가 다녀갔다').filter((x) => x.kind === 'name')
  assert.deepEqual(f.map((x) => [x.text, x.sure]), [['박진우', false]])
})

test('한 번 이름으로 잡히면 문서 전체에서 같은 사람이다', () => {
  const segs = [seg('김철수 과장 참석', { id: 'a' }), seg('내일 김철수가 방문한다', { id: 'b' })]
  const r = PG.core.scan(segs)
  const ns = r.findings.filter((f) => f.kind === 'name')
  assert.equal(ns.length, 2)
  assert.equal(ns[0].person, ns[1].person)
  assert.equal(r.people.length, 1)
  assert.equal(ns[1].sure, true)
})

test('표의 같은 행에 있는 전화·메일·주소·생일은 그 행의 이름에게 묶인다', () => {
  const cell = (id, label, text) => seg(text, { id, label, group: 'g1' })
  const segs = [cell('a', '고객명', '김하은'), cell('b', '전화', '010-1111-2222'), cell('c', '이메일', 'h@example.com')]
  const r = PG.core.scan(segs)
  const who = r.findings.find((f) => f.kind === 'name').person
  assert.deepEqual(r.findings.map((f) => f.person), [who, who, who])
  assert.deepEqual(r.people, [{ id: who, name: '김하은', role: '고객' }])
})

test('한 문단에서 이름 바로 뒤의 전화·메일은 그 사람에게 묶이고 역할은 직함에서 고른다', () => {
  const r = PG.core.scan([seg('이서연 과장 010-2345-6789 / 윤재호 02-555-1234')])
  const [n1, p1, n2, p2] = r.findings
  assert.equal(p1.person, n1.person)
  assert.equal(p2.person, n2.person)
  assert.notEqual(n1.person, n2.person)
  assert.equal(r.people[0].role, '직원')
  assert.equal(PG.core.scan([seg('성명: 홍길동')]).people[0].role, '사람')
})
