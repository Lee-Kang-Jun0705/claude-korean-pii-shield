// 나라 고르기: 나라마다 분류와 근거 조문이 바뀐다. 기본은 한국 그대로다.
import test from 'node:test'
import assert from 'node:assert/strict'
import { C, K, inRegion } from './fixtures/region-helper.mjs'
import { find } from './fixtures/core-helper.mjs'

test('나라는 다섯이고 처음 값은 한국이며, 모르는 나라는 한국으로 본다', () => {
  assert.equal(C.region, 'kr')
  assert.deepEqual(Object.keys(C.regions).sort(), ['cn', 'eu', 'jp', 'kr', 'us'])
  assert.equal(inRegion('mars', () => C.region), 'kr')
})

test('한국 표는 예전 그대로다', () => {
  assert.deepEqual([K('kr', 'passport').level, K('kr', 'passport').law], ['red', '개인정보 보호법 제24조'])
  assert.equal(K('kr', 'ssn').level, 'red')
  assert.match(K('kr', 'ssn').why, /법 조문이 아니라/)
})

test('나라마다 분류와 근거 조문이 바뀐다', () => {
  assert.equal(K('us', 'ssn').law, 'CCPA 1798.140(ae)(1)(A)')
  assert.equal(K('us', 'password').law, 'CCPA 1798.140(ae)(1)(B)')
  assert.equal(K('us', 'name').law, 'CCPA 1798.140(v)(1)')
  assert.deepEqual([K('eu', 'passport').level, K('eu', 'passport').law], ['yellow', 'GDPR 제4조 제1호'])
  assert.equal(K('eu', 'rrn').law, 'GDPR 제87조')
  assert.equal(K('eu', 'sensitive').law, 'GDPR 제9조·제10조')
  assert.equal(K('jp', 'mynumber').law, '일본 마이넘버법 제19조·제20조')
  assert.deepEqual([K('jp', 'driver').level, K('jp', 'sensitive').law], ['yellow', '일본 개인정보보호법 제2조 제3항'])
  assert.deepEqual([K('cn', 'card').law, K('cn', 'account').law], ['중국 개인정보보호법 제28조', '중국 개인정보보호법 제28조'])
  assert.equal(K('cn', 'passport').level, 'yellow')
  for (const id of ['kr', 'us', 'eu', 'jp', 'cn']) for (const k of ['rrn', 'ssn', 'mynumber', 'cnid']) assert.equal(K(id, k).level, 'red', id + k)
})

test('유럽을 고르면 여권번호는 지우지 않고 꼬리표로 바꾼다', () => {
  assert.equal(find('여권 M12345678', { purpose: 'outside' })[0].action, 'delete')
  assert.equal(inRegion('eu', () => find('여권 M12345678', { purpose: 'outside' })[0].action), 'mask')
})
