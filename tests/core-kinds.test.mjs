// 종류별 찾기: 한 줄 안의 값이 알맞은 종류·분류(빨강/노랑)·확실함으로 잡히는지
import test from 'node:test'
import assert from 'node:assert/strict'
import { find } from './fixtures/core-helper.mjs'

// [글, 종류, 잡혀야 할 글자, 분류, 확실함]
const CASES = [
  ['주민번호 900101-1234567 입니다', 'rrn', '900101-1234567', 'red', true],
  ['외국인등록번호 900101-5234567', 'frn', '900101-5234567', 'red', true],
  ['여권번호 M12345678', 'passport', 'M12345678', 'red', true],
  ['운전면허 11-22-123456-78', 'driver', '11-22-123456-78', 'red', true],
  ['카드 4242-4242-4242-4242', 'card', '4242-4242-4242-4242', 'red', true],
  ['국민은행 계좌 123456-78-901234', 'account', '123456-78-901234', 'red', true],
  ['비밀번호: abc12345!', 'password', 'abc12345!', 'red', true],
  ['당뇨 치료 중', 'sensitive', '당뇨', 'red', false],
  ['성명: 홍길동', 'name', '홍길동', 'yellow', true],
  ['전화 010-1234-5678', 'phone', '010-1234-5678', 'yellow', true],
  ['메일 a.b@example.com', 'email', 'a.b@example.com', 'yellow', true],
  ['서울특별시 강남구 테헤란로 152', 'address', '서울특별시 강남구 테헤란로 152', 'yellow', true],
  ['생년월일 1990-03-15', 'birth', '1990-03-15', 'yellow', true],
  ['사번: A-10234', 'etc', 'A-10234', 'yellow', false],
]
for (const [text, kind, hit, level, sure] of CASES) {
  test(kind + ' 을(를) 찾는다: ' + text, () => {
    const fs = find(text).filter((f) => f.kind === kind)
    assert.equal(fs.length, 1, JSON.stringify(find(text)))
    assert.equal(fs[0].text, hit)
    assert.equal(fs[0].level, level)
    assert.equal(fs[0].sure, sure)
  })
}

test('찾은 것에는 사람이 읽을 이유와 종류 이름이 붙는다', () => {
  const f = find('주민번호 900101-1234567')[0]
  assert.equal(f.kindLabel, '주민등록번호')
  assert.ok(f.why.length > 5)
  assert.equal(f.action, 'delete')
})

test('용도가 밖으로 보내기면 노랑은 바꿈, 안에서 쓰기면 그대로 둔다', () => {
  assert.equal(find('성명: 홍길동', { purpose: 'outside' })[0].action, 'mask')
  assert.equal(find('성명: 홍길동', { purpose: 'inside' })[0].action, 'keep')
})
