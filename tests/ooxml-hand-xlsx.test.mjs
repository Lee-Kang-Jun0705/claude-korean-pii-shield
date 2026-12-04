import test from 'node:test'
import assert from 'node:assert/strict'
import { PG, seg, edit, part } from './fixtures/ooxml-util.mjs'

const M = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"'
const REL = 'xmlns="http://schemas.openxmlformats.org/package/2006/relationships"'
const sheet = '<worksheet ' + M + '><sheetData><row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c></row>' +
  '<row r="2"><c r="A2" t="s"><v>0</v></c><c r="B2" t="inlineStr"><is><r><t>홍</t></r><r><rPr><b/></rPr><t>길동</t></r></is></c></row></sheetData></worksheet>'
const FILES = {
  '[Content_Types].xml': '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"/>',
  'xl/workbook.xml': '<workbook ' + M + ' xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="표" sheetId="1" r:id="rId1"/></sheets></workbook>',
  'xl/_rels/workbook.xml.rels': '<Relationships ' + REL + '><Relationship Id="rId1" Type="x/worksheet" Target="worksheets/sheet1.xml"/></Relationships>',
  'xl/sharedStrings.xml': '<sst ' + M + ' count="3" uniqueCount="2"><si><t>홍길동</t><rPh sb="0" eb="3"><t>ホンギルドン</t></rPh></si><si><t>이순신</t></si></sst>',
  'xl/worksheets/sheet1.xml': sheet,
}
const build = () => PG.zip.write(Object.entries(FILES).map(([name, t]) => ({ name, data: PG.util.encode(t) })))

test('후리가나(rPh)는 글자에 넣지 않고, 서식 나뉜 인라인 글자는 한 칸으로 읽힌다', async () => {
  const doc = await PG.formats.open('a.xlsx', await build())
  assert.deepEqual(doc.segments.map((s) => s.text), ['홍길동', '이순신', '홍길동', '홍길동'])
  assert.deepEqual([seg(doc, 'S0!A2').label, seg(doc, 'S0!B2').label], ['홍길동', '이순신'])
})

test('공유 문자열을 한 칸만 고치면 count 가 줄고, 모두 고치면 후리가나까지 지워지되 항목 순서·개수는 같다', async () => {
  const doc = await PG.formats.open('a.xlsx', await build())
  const one = await PG.formats.save(doc, [edit(seg(doc, 'S0!A2'), '홍길동', '[A]')], 'same')
  assert.match(await part(one.bytes, 'xl/sharedStrings.xml'), /count="2" uniqueCount="2"/)
  assert.ok((await part(one.bytes, 'xl/sharedStrings.xml')).includes('ホンギルドン'))
  assert.match(await part(one.bytes, 'xl/worksheets/sheet1.xml'), /<c r="B2" t="inlineStr"><is><r><t>홍<\/t>/)
  const all = await PG.formats.save(doc, doc.segments.map((s) => ({ segId: s.id, text: '[X]', edits: [] })), 'same')
  const sst = await part(all.bytes, 'xl/sharedStrings.xml')
  assert.equal(sst.match(/<si>/g).length, 2)
  assert.ok(!/홍길동|ホンギルドン|이순신/.test(sst))
  assert.ok(!/홍길동|길동/.test(await part(all.bytes, 'xl/worksheets/sheet1.xml')))
})
