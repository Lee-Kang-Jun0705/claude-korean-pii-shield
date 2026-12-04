// 한글(HWPX) 저장 시 본문 밖 정리 시험: 미리보기 글자·그림, 작성자·날짜, 링크 주소, 변경 기록 작성자에 원래 글자가 남지 않는다
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { load, fixture } from './load.mjs'
import { redact, LEAK } from './fixtures/hwp-redact.mjs'
const PG = load('base', 'hwp')
const bytes = () => new Uint8Array(fs.readFileSync(fixture('hwp-sample.hwpx')))
const open = () => PG.formats.open('hwp-sample.hwpx', bytes())
const leaks = async (b) => (await PG.zip.read(b)).filter((e) => LEAK.test(PG.util.decode(e.data))).map((e) => e.name)

test('시험 자료 자체에는 원래 글자가 본문 밖에도 들어 있다', async () => {
  assert.deepEqual((await leaks(bytes())).sort(), ['Contents/content.hpf', 'Contents/section0.xml', 'Preview/PrvText.txt'])
  assert.ok((await PG.zip.read(bytes())).some((e) => e.name === 'Preview/PrvImage.png'))
})
test('저장한 ZIP 의 모든 항목에 원래 글자가 없다 (미리보기·작성자·링크 주소 포함)', async () => {
  const doc = await open(), out = await PG.formats.save(doc, redact(doc), 'same')
  assert.deepEqual(await leaks(out.bytes), [])
  const names = (await PG.zip.read(out.bytes)).map((e) => e.name)
  assert.ok(!names.some((n) => /PrvImage/.test(n)) && names.includes('Preview/PrvText.txt'))
  assert.ok(!/PrvImage/.test(PG.util.decode((await PG.zip.read(out.bytes)).find((e) => e.name === 'Contents/content.hpf').data)))
})
test('처리한 것은 경고로 알린다', async () => {
  const doc = await open(), w = (await PG.formats.save(doc, redact(doc), 'same')).warnings.join(' / ')
  for (const k of ['문서 정보', '미리보기 그림', '미리보기 글자']) assert.ok(w.includes(k), k + ' 안내가 없다: ' + w)
})
test('변경 기록 작성자 이름과 edits 가 어긋난 조각도 원래 글자가 남지 않는다', async () => {
  const doc = await open(), h = doc.internal.entries.find((e) => e.name === 'Contents/header.xml')
  const xml = PG.util.decode(h.data).replace('</hh:head>', '<hh:trackChangeAuthor id="0" name="김시험"/></hh:head>')
  assert.ok(xml.includes('trackChangeAuthor'))
  h.data = PG.util.encode(xml)
  const ch = redact(doc)
  ch[0].edits = []
  const out = await PG.formats.save(doc, ch, 'same')
  assert.deepEqual(await leaks(out.bytes), [])
  const back = await PG.formats.open('o.hwpx', out.bytes)
  assert.equal(back.segments[0].text, '머리말 김시험'.replace('김시험', '[이름]'))
})
