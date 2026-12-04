import test from 'node:test'
import assert from 'node:assert/strict'
import { PG, openFix, seg, edit, maskAll, part, leaks } from './fixtures/ooxml-util.mjs'

test('엑셀 열기: 시트·숨은 시트·숫자 칸·메모가 조각이 된다', async () => {
  const doc = await openFix('xlsx')
  const c = seg(doc, 'S0!C2')
  assert.deepEqual([c.text, c.where, c.group, c.label], ['9001011234567', '명단!C2', 'S0r2', '주민번호'])
  assert.equal(seg(doc, 'S1!A2').where, '숨은 시트 급여!A2')
  assert.equal(seg(doc, 'S1!B2').text, '3000000')
  assert.deepEqual([seg(doc, 'C0!A2').where, seg(doc, 'C0!A2').text], ['명단!A2 메모', '홍길동 본인 확인'])
  assert.equal(seg(doc, 'S0!A1').label, undefined)
})

test('숫자 칸을 고치면 글자 칸(인라인 문자열)이 되고 원래 숫자는 남지 않는다', async () => {
  const doc = await openFix('xlsx')
  const out = await PG.formats.save(doc, [{ segId: 'S0!C2', text: '[삭제:주민등록번호]', edits: [] }], 'same')
  const back = await PG.formats.open('x.xlsx', out.bytes)
  assert.equal(seg(back, 'S0!C2').text, '[삭제:주민등록번호]')
  assert.equal(seg(back, 'S0!C3').text, '9001021234567')
  assert.match(await part(out.bytes, 'xl/worksheets/sheet1.xml'), /<c r="C2"[^>]* t="inlineStr"><is>/)
  assert.deepEqual(await leaks(out.bytes, ['9001011234567']), [])
})

test('메모를 고치면 메모 글자가 바뀌고 메모 작성자 이름은 지워진다', async () => {
  const doc = await openFix('xlsx')
  const out = await PG.formats.save(doc, [edit(seg(doc, 'C0!A2'), '홍길동', '[고객A]')], 'same')
  assert.equal(seg(await PG.formats.open('x.xlsx', out.bytes), 'C0!A2').text, '[고객A] 본인 확인')
  assert.deepEqual(await leaks(out.bytes, ['박수정', '김작성']), [])
  assert.ok(out.warnings.some((w) => w.includes('메모 작성자')))
})
