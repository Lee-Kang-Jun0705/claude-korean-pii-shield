// 한글(HWPX) 고쳐 저장 시험: 바뀐 범위만 고치고 서식(run)·탭·줄바꿈은 그대로, 다시 열면 고친 글자
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { load, fixture } from './load.mjs'
import { redact } from './fixtures/hwp-redact.mjs'
const PG = load('base', 'hwp')
const bytes = () => new Uint8Array(fs.readFileSync(fixture('hwp-sample.hwpx')))
const open = (b) => PG.formats.open('hwp-sample.hwpx', b || bytes())
const part = async (b, n) => PG.util.decode((await PG.zip.read(b)).find((e) => e.name === n).data)

test('고친 범위만 바뀌고 다시 열면 고친 글자가 나온다', async () => {
  const doc = await open(), out = await PG.formats.save(doc, redact(doc), 'same')
  assert.equal(out.ext, 'hwpx')
  const back = await open(out.bytes), at = (w) => back.segments.find((s) => s.where === w).text
  assert.equal(back.segments.length, doc.segments.length)
  assert.equal(at('본문 1번째 문단'), '고객 [이름] 님께 안내드립니다.')
  assert.equal(at('본문 2번째 문단'), '이름\t[이름]\n번호 [전화]')
  assert.equal(at('표 1의 2행 2열'), '[전화]')
  assert.deepEqual([at('머리말'), at('각주'), at('메모')], ['머리말 [이름]', '각주 [이름]', '메모 [이름]'])
})
test('서식(run)·탭·줄바꿈은 그대로 둔다', async () => {
  const doc = await open(), sec = await part((await PG.formats.save(doc, redact(doc), 'same')).bytes, 'Contents/section0.xml')
  assert.ok(sec.includes('<hp:run charPrIDRef="1"><hp:t>[이름]</hp:t></hp:run>'))
  assert.ok(sec.includes('<hp:run charPrIDRef="0"><hp:t>고객 </hp:t></hp:run>'))
  assert.ok(sec.includes('<hp:tab width="4000" leader="0" type="1"/>') && sec.includes('<hp:lineBreak/>'))
})
test('고친 것이 없으면 본문은 바이트 그대로', async () => {
  const doc = await open(), out = await PG.formats.save(doc, [], 'same')
  assert.equal(await part(out.bytes, 'Contents/section0.xml'), await part(bytes(), 'Contents/section0.xml'))
  assert.deepEqual((await open(out.bytes)).segments, doc.segments)
})
test('mimetype 은 맨 앞에 무압축으로 둔다', async () => {
  const doc = await open(), ents = await PG.zip.read((await PG.formats.save(doc, redact(doc), 'same')).bytes)
  assert.equal(ents[0].name, 'mimetype')
  assert.equal(ents[0].stored, true)
  assert.equal(PG.util.decode(ents[0].data), 'application/hwp+zip')
})
