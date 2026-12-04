import test from 'node:test'
import assert from 'node:assert/strict'
import { PG, makeDocx, seg, part } from './fixtures/ooxml-util.mjs'

const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"'
const tx = (t) => '<w:r><w:t>' + t + '</w:t></w:r>'
const cell = (t, pr = '') => '<w:tc>' + pr + '<w:p>' + (t ? tx(t) : '') + '</w:p></w:tc>'
const BODY = '<w:p><w:pPr><w:tabs><w:tab w:val="left" w:pos="720"/></w:tabs></w:pPr>' + tx('가') + '<w:r><w:tab/></w:r><w:r><w:t>나</w:t><w:br/><w:t>다</w:t></w:r></w:p>' +
  '<w:tbl><w:tr>' + cell('머리') + cell('', '<w:tcPr><w:gridSpan w:val="2"/></w:tcPr>') + cell('셋째') + '</w:tr>' +
  '<w:tr>' + ['값1', '값2', '값3', '값4'].map((t) => cell(t)).join('') + '</w:tr></w:tbl>' +
  '<w:p><w:r><w:pict><w:txbxContent><w:p>' + tx('상자안') + '</w:p></w:txbxContent></w:pict></w:r>' + tx('상자밖') + '</w:p>'
const EXTRA = {
  'word/footnotes.xml': '<w:footnotes ' + W + '><w:footnote w:id="1"><w:p>' + tx('각주 홍길동') + '</w:p></w:footnote></w:footnotes>',
  'word/endnotes.xml': '<w:endnotes ' + W + '><w:endnote w:id="1"><w:p>' + tx('미주 홍길동') + '</w:p></w:endnote></w:endnotes>',
}
const open = async () => PG.formats.open('a.docx', await makeDocx(BODY, EXTRA))

test('탭·줄바꿈은 글자로 읽히고 탭 위치 설정은 탭으로 세지 않는다, 각주·미주·글상자도 조각이 된다', async () => {
  const doc = await open()
  assert.equal(seg(doc, 'b0:0').text, '가\t나\n다')
  assert.equal(seg(doc, 'n0:0').text, '각주 홍길동')
  assert.equal(seg(doc, 'e0:0').text, '미주 홍길동')
  assert.deepEqual(['b0:8', 'b0:9'].map((id) => seg(doc, id).text), ['상자밖', '상자안'])
})

test('칸을 합친 표: 머리글은 칸 위치로 이어지고 머리글 없는 칸에는 label 이 없다', async () => {
  const doc = await open()
  const lab = ['b0:4', 'b0:5', 'b0:6', 'b0:7'].map((id) => seg(doc, id).label)
  assert.deepEqual(lab, ['머리', undefined, undefined, '셋째'])
})

test('고쳐 저장: 탭·줄바꿈 사이의 글자만 바뀌고 각주도 바뀌며, 편집 목록 없이 글자만 바뀌어도 반영된다', async () => {
  const doc = await open()
  const ed = [{ start: 2, end: 3, text: '[X]', action: 'mask' }]
  const ch = [{ segId: 'b0:0', text: '가\t[X]\n다', edits: ed }, { segId: 'n0:0', text: '각주 [A]', edits: [] }]
  const out = await PG.formats.save(doc, ch, 'same')
  const back = await PG.formats.open('a.docx', out.bytes)
  assert.deepEqual(['b0:0', 'n0:0'].map((id) => seg(back, id).text), ['가\t[X]\n다', '각주 [A]'])
  assert.ok((await part(out.bytes, 'word/document.xml')).includes('<w:tabs><w:tab w:val="left" w:pos="720"/></w:tabs>'))
  doc.segments.filter((s) => !['b0:0', 'n0:0'].includes(s.id)).forEach((s) => assert.deepEqual(seg(back, s.id), s))
})
