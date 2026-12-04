// 틀리게 잡으면 안 되는 것: 날짜가 아닌 13자리, 룬 검사 실패, 흔한 낱말, 이미 가린 꼬리표
import test from 'node:test'
import assert from 'node:assert/strict'
import { PG, seg, find } from './fixtures/core-helper.mjs'

const none = (text, kind) => assert.deepEqual(find(text).filter((f) => !kind || f.kind === kind).map((f) => f.text), [], text)

test('날짜가 아닌 13자리·없는 달·앞뒤가 숫자인 번호는 주민번호가 아니다', () => {
  none('주문번호 1234567890123', 'rrn')
  none('991301-1234567', 'rrn')
  none('9900101-1234567', 'rrn')
  none('900101-12345678', 'rrn')
})

test('룬 검사에 실패한 16자리는 카드가 아니다', () => {
  none('4242-4242-4242-4243', 'card')
  none('4242424242424243', 'card')
})

test('김치찌개·이사회·정리·박물관은 확실한 이름으로 잡지 않는다', () => {
  for (const w of ['김치찌개', '이사회', '정리', '이사회 안건은 정리한다', '박물관 관람'])
    assert.deepEqual(find(w).filter((f) => f.kind === 'name' && f.sure), [], w)
})

test('흔한 낱말 + 조사(안건은·이사회는)는 확인필요로도 이름으로 올리지 않는다', () => {
  for (const w of ['이사회 안건은 정리해서 공유한다', '안건은 담당 부서', '이사회는 열린다']) none(w, 'name')
})

test('날짜·금액·시간·공문번호는 전화번호나 생년월일이 아니다', () => {
  for (const w of ['2026-12-04 발송', '계약금액 12,345,678원', '10:30~12:00', '제2026-1234호 공문', '버전 1.2.3'])
    assert.deepEqual(find(w).filter((f) => f.sure), [], w)
})

test('이미 가린 꼬리표 안의 글자는 다시 잡지 않는다', () => {
  none('[사람A] 님의 [삭제:주민등록번호] 와 [사람A·전화] [메일1]')
})

test('엑셀이 숫자로 바꾼 값은 머리글이 연락처·주민등록번호일 때만 확실히 잡는다', () => {
  const r = (label, text) => PG.core.scan([seg(text, { label })]).findings
  assert.equal(r('연락처', '1044445555')[0].kind, 'phone')
  assert.equal(r('주민등록번호', '9001011234567')[0].kind, 'rrn')
  assert.deepEqual(r('비고', '1044445555').filter((f) => f.sure), [])
})
