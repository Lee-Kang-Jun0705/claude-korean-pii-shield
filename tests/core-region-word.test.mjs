// 다른 나라 전화·외국어 낱말·외국어 머리글 찾기
import test from 'node:test'
import assert from 'node:assert/strict'
import { C, kinds, inRegion } from './fixtures/region-helper.mjs'
import { find, seg } from './fixtures/core-helper.mjs'

test('다른 나라 전화: + 나라 번호는 늘, 그 나라 안 모양은 그 나라를 골랐을 때만', () => {
  assert.ok(kinds('tel +1 415 555 0132').includes('phone'))
  assert.ok(kinds('tel +81 3-1234-5678').includes('phone'))
  assert.ok(!kinds('tel (415) 555-0132').includes('phone'))
  assert.ok(inRegion('us', () => kinds('tel (415) 555-0132')).includes('phone'))
  assert.ok(inRegion('jp', () => kinds('電話 090-1234-5678')).includes('phone'))
  assert.ok(inRegion('cn', () => kinds('电话 138 1234 5678')).includes('phone'))
})

test('외국어 낱말: 민감정보·비밀번호·생년월일', () => {
  assert.ok(kinds('diagnosis: diabetes').includes('sensitive'))
  assert.ok(kinds('病歴あり').includes('sensitive'))
  assert.equal(find('パスワード：abc123').find((f) => f.kind === 'password').text, 'abc123')
  assert.equal(find('生年月日：1990年3月15日').find((f) => f.kind === 'birth').text, '1990年3月15日')
})

test('외국어 머리글 표: Name·Address 칸을 잡는다', () => {
  const r = C.scan([seg('John Smith', { id: 'a', label: 'Name' }), seg('1 Main St, Springfield', { id: 'b', label: 'Address' })], {})
  assert.deepEqual(r.findings.map((f) => f.kind), ['name', 'address'])
})
