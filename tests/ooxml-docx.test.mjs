import test from 'node:test'
import assert from 'node:assert/strict'
import { PG, openFix, seg, edit, part } from './fixtures/ooxml-util.mjs'

test('워드 열기: 쪼개진 글자는 한 문단으로, 표는 같은 행·머리글로 묶인다', async () => {
  const doc = await openFix('docx')
  assert.equal(doc.format, 'docx')
  assert.equal(seg(doc, 'b0:0').text, '고객 홍길동 연락처 010-0000-1234')
  const c = seg(doc, 'b0:5')
  assert.deepEqual([c.text, c.label, c.group, c.where], ['010-0000-1234', '연락처', 'b0:t0r1', '본문 표1 2행 2열'])
  assert.equal(seg(doc, 'b0:4').group, c.group)
  assert.equal(seg(doc, 'b0:1').label, undefined)
  assert.deepEqual(['h0:0', 'f0:0', 'c0:0'].map((id) => seg(doc, id).where.split(' ')[0]), ['머리글', '바닥글', '메모'])
  assert.ok(!doc.segments.some((s) => s.text.includes('지운이름')))
})

test('쪼개진 글자 일부를 고쳐 저장하면 그 글자만 바뀌고 굵은 서식과 나머지 조각은 그대로다', async () => {
  const doc = await openFix('docx')
  const out = await PG.formats.save(doc, [edit(seg(doc, 'b0:0'), '홍길동', '[고객A]')], 'same')
  const back = await PG.formats.open('x.docx', out.bytes)
  assert.equal(seg(back, 'b0:0').text, '고객 [고객A] 연락처 010-0000-1234')
  doc.segments.filter((s) => s.id !== 'b0:0').forEach((s) => assert.deepEqual(seg(back, s.id), s))
  assert.match(await part(out.bytes, 'word/document.xml'), /<w:b\/>.{0,40}<w:t[^>]*>\[고객A\]<\/w:t>/s)
})

test('변경 기록의 지운 글자·작성자·메일 링크는 저장 때 없어지고 알림이 남는다', async () => {
  const doc = await openFix('docx')
  const out = await PG.formats.save(doc, [], 'same')
  assert.ok(!(await part(out.bytes, 'word/document.xml')).includes('지운이름'))
  for (const key of ['지운 글자', '문서 정보', '링크', '작성자']) assert.ok(out.warnings.some((w) => w.includes(key)), key)
  const back = await PG.formats.open('x.docx', out.bytes)
  assert.deepEqual(back.segments, doc.segments)
})

test('여러 줄 글에서 두 군데를 한꺼번에 고쳐도 사이 글자는 그대로다', async () => {
  const doc = await openFix('docx')
  const s = seg(doc, 'b0:0')
  const edits = [{ start: 3, end: 6, text: '[이름]', action: 'mask' }, { start: 11, end: 24, text: '[삭제:전화번호]', action: 'delete' }]
  const text = '고객 [이름] 연락처 [삭제:전화번호]'
  const out = await PG.formats.save(doc, [{ segId: s.id, text, edits }], 'same')
  assert.equal(seg(await PG.formats.open('x.docx', out.bytes), 'b0:0').text, text)
})
