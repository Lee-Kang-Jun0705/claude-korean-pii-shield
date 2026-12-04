import test from 'node:test'
import assert from 'node:assert/strict'
import { load } from './load.mjs'

const { zip, formats, detect } = load('base')

test('메모장: 줄을 고쳐 저장하면 다른 줄과 줄바꿈 방식은 그대로다', async () => {
  const doc = await formats.open('메모.txt', zip.encode('첫 줄\r\n\r\n셋째 줄 010-1234-5678\r\n'))
  assert.deepEqual(doc.segments.map((s) => s.id), ['L0', 'L2'])
  const out = await formats.save(doc, [{ segId: 'L2', text: '셋째 줄 [전화1]', edits: [] }], 'same')
  assert.equal(zip.decode(out.bytes), '첫 줄\r\n\r\n셋째 줄 [전화1]\r\n')
})

test('CSV: 머리글이 label 로 붙고, 칸을 고쳐 저장한다', async () => {
  const doc = await formats.open('명단.csv', zip.encode('성명,전화\n이강준,"010-1,234"\n'))
  const name = doc.segments.find((s) => s.id === 'R1C0')
  assert.equal(name.label, '성명')
  assert.equal(name.group, 'r1')
  const out = await formats.save(doc, [{ segId: 'R1C0', text: '[고객A]', edits: [] }], 'same')
  assert.equal(zip.decode(out.bytes.subarray(3)), '성명,전화\r\n[고객A],"010-1,234"')
})

test('CSV 를 메모장으로 내보내면 같은 행은 탭으로 이어진다', async () => {
  const doc = await formats.open('명단.csv', zip.encode('성명,전화\n이강준,010\n'))
  const out = await formats.save(doc, [{ segId: 'R1C0', text: '[고객A]', edits: [] }], 'txt')
  assert.equal(zip.decode(out.bytes.subarray(3)), '성명\t전화\r\n[고객A]\t010')
  assert.deepEqual(formats.targets(doc).map((t) => t.id), ['same', 'txt'])
})

test('옛 윈도우 메모장(EUC-KR) 글도 읽는다', async () => {
  const doc = await formats.open('옛.txt', new Uint8Array([0xb0, 0xa1, 0xb3, 0xaa, 0xb4, 0xd9]))
  assert.equal(doc.segments[0].text, '가나다')
})

test('형식 가리기', () => {
  const b = (...x) => new Uint8Array(x)
  assert.equal(detect('a.pdf', b(0x25, 0x50, 0x44, 0x46)), 'pdf')
  assert.equal(detect('a.docx', b(0x50, 0x4b, 3, 4)), 'docx')
  assert.equal(detect('a.hwp', b(0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1)), 'hwp')
  assert.equal(detect('a.doc', b(0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1)), 'legacy-office')
  assert.equal(detect('a.txt', zip.encode('가나다')), 'txt')
  assert.equal(detect('a.txt', b()), 'empty')
})
