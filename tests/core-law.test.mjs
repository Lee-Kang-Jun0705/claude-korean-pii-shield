// 근거 조문(law)과 이유(why): laws.js 한 곳에 모은 표가 계약과 같다
import test from 'node:test'
import assert from 'node:assert/strict'
import { PG, find } from './fixtures/core-helper.mjs'

const K = PG.core.kinds
const L = '개인정보 보호법 제'
const LAW = { rrn: L + '24조의2', frn: L + '24조', passport: L + '24조', driver: L + '24조', sensitive: L + '23조',
  name: L + '2조 제1호', phone: L + '2조 제1호', email: L + '2조 제1호', address: L + '2조 제1호', birth: L + '2조 제1호' }

test('종류마다 알맞은 조문이 붙는다', () => {
  for (const [kind, law] of Object.entries(LAW)) assert.equal(K[kind].law, law, kind)
})

test('카드·계좌·비밀번호는 조문이 없고 이유에 법이 아니라 안전 기준이라고 밝힌다', () => {
  for (const kind of ['card', 'account', 'password']) {
    assert.equal(K[kind].law, '', kind)
    assert.match(K[kind].why, /법 조문이 아니라/, kind)
  }
})

test('빨강은 주민·외국인·다른 나라 신분 번호·여권·면허·카드·계좌·비밀번호·민감정보, 나머지는 노랑이다', () => {
  const red = Object.keys(K).filter((k) => K[k].level === 'red').sort()
  assert.deepEqual(red, ['account', 'card', 'cnid', 'driver', 'frn', 'mynumber', 'passport', 'password', 'rrn', 'sensitive', 'ssn'])
  const yellow = Object.keys(K).filter((k) => K[k].level === 'yellow').sort()
  assert.deepEqual(yellow, ['address', 'birth', 'custom', 'email', 'etc', 'name', 'phone'])
})

test('찾은 결과의 law·why 는 종류 표와 같다', () => {
  const f = find('주민번호 900101-1234567')[0]
  assert.equal(f.law, K.rrn.law)
  assert.equal(f.why, K.rrn.why)
})
