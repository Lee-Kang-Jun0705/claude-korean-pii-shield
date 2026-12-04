import test from 'node:test'
import assert from 'node:assert/strict'
import { PG, openFix, seg, edit, leaks } from './fixtures/ooxml-util.mjs'

test('PPT 열기: 슬라이드·발표자 노트·표(같은 행·머리글)', async () => {
  const doc = await openFix('pptx')
  assert.deepEqual([seg(doc, 'P1:1').text, seg(doc, 'P1:1').where], ['연락처 010-0000-1234', '슬라이드 1'])
  assert.deepEqual([seg(doc, 'N1:0').text, seg(doc, 'N1:0').where], ['담당자 이순신 메모', '슬라이드 1 발표자 노트'])
  const c = seg(doc, 'P2:4')
  assert.deepEqual([c.where, c.group, c.label], ['슬라이드 2 표1 2행 2열', 'P2:t0r1', '전화'])
  assert.equal(seg(doc, 'P2:3').group, c.group)
  assert.ok(!doc.segments.some((s) => /^\d+$/.test(s.text.trim())))
})

test('PPT 고쳐 저장: 바뀐 조각만 바뀌고 다시 열면 나머지는 그대로다', async () => {
  const doc = await openFix('pptx')
  const ch = [edit(seg(doc, 'P1:1'), '010-0000-1234', '[고객A·전화]'), edit(seg(doc, 'N1:0'), '이순신', '[담당자A]')]
  const out = await PG.formats.save(doc, ch, 'same')
  const back = await PG.formats.open('x.pptx', out.bytes)
  assert.equal(seg(back, 'P1:1').text, '연락처 [고객A·전화]')
  assert.equal(seg(back, 'N1:0').text, '담당자 [담당자A] 메모')
  doc.segments.filter((s) => !['P1:1', 'N1:0'].includes(s.id)).forEach((s) => assert.deepEqual(seg(back, s.id), s))
  assert.deepEqual(await leaks(out.bytes, ['김작성', '박수정']), [])
  assert.ok(out.warnings.some((w) => w.includes('문서 정보')))
})
