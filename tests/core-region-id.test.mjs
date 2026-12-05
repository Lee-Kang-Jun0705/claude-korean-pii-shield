// 다른 나라 신분 번호·IBAN 찾기: 끝자리 검사가 맞고, 나라나 낱말이 맞을 때만 잡는다.
import test from 'node:test'
import assert from 'node:assert/strict'
import { CN, MY, MY_SPLIT, SSN, kinds, inRegion } from './fixtures/region-helper.mjs'

test('사회보장번호: 낱말이 있으면 어느 나라든, 없으면 미국일 때만, 매기지 않는 번호는 빼고', () => {
  assert.ok(kinds('SSN ' + SSN).includes('ssn'))
  assert.ok(!kinds('번호 ' + SSN).includes('ssn'))
  assert.ok(inRegion('us', () => kinds('번호 ' + SSN)).includes('ssn'))
  assert.ok(!inRegion('us', () => kinds('SSN 666-45-6789')).includes('ssn'))
})

test('마이넘버: 끝자리가 맞고, 낱말이 있거나 일본에서 4-4-4 로 적었을 때만', () => {
  assert.ok(kinds('マイナンバー ' + MY).includes('mynumber'))
  assert.ok(!kinds('번호 ' + MY_SPLIT).includes('mynumber'))
  assert.ok(inRegion('jp', () => kinds('番号 ' + MY_SPLIT)).includes('mynumber'))
  const wrong = MY_SPLIT.slice(0, -1) + ((+MY_SPLIT.slice(-1) + 1) % 10)
  assert.ok(!inRegion('jp', () => kinds('番号 ' + wrong)).includes('mynumber'))
})

test('중국 신분증번호는 어느 나라든 잡고, 끝자리가 틀리면 잡지 않는다', () => {
  assert.ok(kinds('身份证 ' + CN).includes('cnid'))
  const wrong = CN.slice(0, 17) + (CN[17] === '1' ? '2' : '1')
  assert.ok(!kinds('身份证 ' + wrong).includes('cnid'))
})

test('IBAN 은 계좌로 잡고, 검사 숫자가 틀리면 잡지 않는다', () => {
  assert.ok(kinds('IBAN DE89 3704 0044 0532 0130 00').includes('account'))
  assert.ok(!kinds('IBAN DE88 3704 0044 0532 0130 00').includes('account'))
})
