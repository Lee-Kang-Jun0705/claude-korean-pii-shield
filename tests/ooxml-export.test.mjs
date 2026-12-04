import test from 'node:test'
import assert from 'node:assert/strict'
import { PG, openFix, seg, maskAll, leaks, pyCheck } from './fixtures/ooxml-util.mjs'

const WORDS = ['홍길동', '010-0000-1234', '9001011234567']

test('새 워드로 내보내기: 문단은 문단으로, 같은 group 은 표의 한 행으로, 파이썬이 열고 원래 글자는 없다', async () => {
  const doc = await openFix('docx')
  const out = await PG.formats.save(doc, maskAll(doc, WORDS), 'docx')
  assert.equal(out.ext, 'docx')
  assert.match(pyCheck(out.bytes, 'docx'), /^ok xml=\d+ open=\d+$/)
  assert.deepEqual(await leaks(out.bytes, WORDS), [])
  const back = await PG.formats.open('x.docx', out.bytes)
  assert.equal(back.segments.length, doc.segments.filter((s) => s.text !== '').length)
  assert.equal(seg(back, 'b0:0').text, '고객 [가림] 연락처 [가림]')
  const row = back.segments.filter((s) => s.group)
  assert.ok(row.length >= 2 && row.every((s) => s.group.startsWith('b0:t')))
})

test('새 엑셀로 내보내기: 같은 group 은 한 행, 나머지는 한 줄에 한 칸, 파이썬(openpyxl)이 열고 원래 글자는 없다', async () => {
  const doc = await openFix('xlsx')
  const out = await PG.formats.save(doc, maskAll(doc, WORDS), 'xlsx')
  assert.equal(out.ext, 'xlsx')
  assert.match(pyCheck(out.bytes, 'xlsx'), /^ok xml=\d+ open=\d+$/)
  assert.deepEqual(await leaks(out.bytes, WORDS), [])
  const back = await PG.formats.open('x.xlsx', out.bytes)
  assert.deepEqual(back.segments.slice(0, 4).map((s) => s.where), ['시트1!A1', '시트1!B1', '시트1!C1', '시트1!D1'])
  assert.equal(seg(back, 'S0!A2').text, '[가림]')
  assert.equal(seg(back, 'S0!C2').text, '[가림]')
})
