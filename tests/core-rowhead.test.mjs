// 세로 머리글 표의 행 머리글(생년월일·주소·비밀번호)로 칸을 잡는다, 띄어 쓴 날짜, 홍길동과 동네 이름
import test from 'node:test'
import assert from 'node:assert/strict'
import { PG, seg } from './fixtures/core-helper.mjs'

const table = (rows) => rows.flatMap((r, i) =>
  r.map((t, j) => seg(t, { id: 'r' + i + 'c' + j, group: 'g' + i, label: i ? rows[0][j] : undefined })))
const kinds = (segs) => PG.core.scan(segs).findings.map((f) => f.kind + ':' + f.text)
const names = (t) => kinds([seg(t)]).filter((k) => k.startsWith('name'))

test('세로 머리글 표: 행 머리글로 생년월일·주소·비밀번호 칸을 잡고, 띄어 쓴 날짜도 맞는다', () => {
  const addr = '서울특별시 종로구 예시로 12, 한빛빌딩 3층'
  const rows = [['고객 이름', '홍길동'], ['생년월일', '1990년 1월 1일'], ['주소', addr], ['비밀번호', 'abcd'], ['비고', '없음']]
  assert.deepEqual(kinds(table(rows)).sort(), ['address:' + addr, 'birth:1990년 1월 1일', 'name:홍길동', 'password:abcd'])
})

test('행 머리글이 생년월일이어도 날짜가 아닌 칸은 생년월일로 잡지 않는다', () => {
  assert.deepEqual(kinds(table([['항목', '값'], ['생년월일', '미기재']])), [])
})

test('홍길동은 지명으로 빠지지 않는다. 시·구 바로 뒤의 …동만 동네 이름이다', () => {
  assert.deepEqual(names('홍길동'), ['name:홍길동'])
  assert.deepEqual(names('서울 종로구 신길동 12'), [])
})
