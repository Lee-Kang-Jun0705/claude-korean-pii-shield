import test from 'node:test'
import assert from 'node:assert/strict'
import { PG, openFix, seg, edit, maskAll, part, leaks, pyCheck } from './fixtures/ooxml-util.mjs'

test('공유 문자열을 여러 칸이 쓸 때: 한 칸만 고치면 나머지는 그대로, 모두 고치면 원래 글자가 사라진다', async () => {
  const doc = await openFix('xlsx', 'ooxml-shared')
  const ids = ['S0!A2', 'S0!B2', 'S1!A2']
  assert.deepEqual(ids.map((id) => seg(doc, id).text), ['홍길동', '홍길동', '홍길동'])
  const one = await PG.formats.save(doc, [edit(seg(doc, 'S0!A2'), '홍길동', '[고객A]')], 'same')
  const b1 = await PG.formats.open('x.xlsx', one.bytes)
  assert.deepEqual(ids.map((id) => seg(b1, id).text), ['[고객A]', '홍길동', '홍길동'])
  assert.ok((await part(one.bytes, 'xl/sharedStrings.xml')).includes('홍길동'))
  const all = await PG.formats.save(doc, maskAll(doc, ['홍길동']), 'same')
  const orig = PG.util.decode(doc.internal.entries.find((e) => e.name === 'xl/sharedStrings.xml').data)
  const sst = await part(all.bytes, 'xl/sharedStrings.xml')
  assert.ok(!sst.includes('홍길동'))
  assert.equal(sst.match(/<si>/g).length, orig.match(/<si>/g).length)
  assert.deepEqual(await leaks(all.bytes, ['홍길동']), [])
  assert.match(pyCheck(all.bytes, 'xlsx'), /^ok xml=\d+ open=\d+$/)
})

test('수식 글자 결과 칸과 서식 섞인 글자 칸: 고치면 수식이 사라지고 서식 조각 속 글자도 바뀐다', async () => {
  const doc = await openFix('xlsx', 'ooxml-shared')
  assert.equal(seg(doc, 'S0!B4').text, '홍길동님')
  assert.equal(seg(doc, 'S0!C2').text, '담당 홍길동 확인')
  assert.ok(!seg(doc, 'S0!B5'))
  const ch = [edit(seg(doc, 'S0!B4'), '홍길동', '[고객A]'), edit(seg(doc, 'S0!C2'), '홍길동', '[고객A]')]
  const out = await PG.formats.save(doc, ch, 'same')
  const sheet = await part(out.bytes, 'xl/worksheets/sheet1.xml')
  assert.ok(!/<c r="B4"[^>]*>(?:(?!<\/c>).)*<f>/s.test(sheet))
  assert.ok(/<c r="B5"[^>]*><f>1\+1<\/f>/.test(sheet))
  const back = await PG.formats.open('x.xlsx', out.bytes)
  assert.deepEqual(['S0!B4', 'S0!C2'].map((id) => seg(back, id).text), ['[고객A]님', '담당 [고객A] 확인'])
})
