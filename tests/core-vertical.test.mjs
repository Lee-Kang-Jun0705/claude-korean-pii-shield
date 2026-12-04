// 세로 머리글 표(항목 | 값), 조직 끝말, 동사 활용형: 고객 상담 기록지에서 틀렸던 것
import test from 'node:test'
import assert from 'node:assert/strict'
import { PG, seg, find } from './fixtures/core-helper.mjs'

// 워드 표처럼: 첫 행은 머리글 없음, 둘째 행부터 첫 행의 같은 열 글자가 머리글(label)
const table = (rows) => rows.flatMap((r, i) =>
  r.map((t, j) => seg(t, { id: 'r' + i + 'c' + j, group: 'g' + i, label: i ? rows[0][j] : undefined })))
const names = (segs) => PG.core.scan(segs).findings.filter((f) => f.kind === 'name').map((f) => f.text + (f.sure ? '!' : '?'))
const INFO = [['고객 이름', '홍길동'], ['생년월일', '1990년 1월 1일'], ['휴대전화', '010-0000-1234'], ['직업', '회사원'], ['비고', '없음']]

test('세로 머리글 표: 첫 행의 값 칸 이름은 잡고, 항목 이름 칸(생년월일·휴대전화·직업)은 이름이 아니다', () => {
  assert.deepEqual(names(table(INFO)), ['홍길동!'])
})

test('세로 머리글 표의 둘째 행 이후 이름 칸도 잡는다', () => {
  const rows = [['항목', '내용'], ['담당', '박지훈'], ['생년월일', '없음'], ['연락처', '없음']]
  assert.deepEqual(names(table(rows)), ['박지훈!'])
})

test('가로 머리글 표는 그대로: 이름 열은 성씨 없는 이름도, 다른 열은 이름이 아니다', () => {
  const rows = [['고객 이름', '생년월일', '직업'], ['김민수', '1990년 1월 1일', '회사원'], ['예준', '1991년 2월 2일', '교사'], ['이서연', '1992년 3월 3일', '의사']]
  assert.deepEqual(names(table(rows)), ['김민수!', '예준!', '이서연!'])
})

test('한 번 이름으로 잡힌 홍길동은 「홍길동 고객님이」에서도 잡힌다', () => {
  const s = [...table(INFO), seg('홍길동 고객님이 지난달 주문한 정수기 필터를 문의함', { id: 't1' })]
  assert.deepEqual(names(s), ['홍길동!', '홍길동!'])
})

test('고객지원팀·상담팀 같은 조직 끝말은 이름이 아니다', () => {
  for (const w of ['한빛생활가전 고객지원팀', '담당: 김민수 과장 (상담팀)', '고객 지원팀 안내', '지원센터 운영'])
    assert.deepEqual(find(w).filter((f) => f.kind === 'name' && /팀|센터/.test(f.text)), [], w)
  assert.deepEqual(names([seg('담당: 김민수 과장 (상담팀)')]), ['김민수!'])
})

test('주문한·정수기·이해한 같은 낱말은 이름 후보도 아니다', () => {
  for (const w of ['지난달 주문한 정수기', '내용을 이해한 뒤 정수기 필터 교체']) assert.deepEqual(names([seg(w)]), [], w)
})
