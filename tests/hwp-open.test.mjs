// 한글(HWPX) 열기 시험: 문단마다 한 조각, 표 묶음·꼬리표, 머리말·꼬리말·각주·메모, 암호 문서 거절
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { load, fixture } from './load.mjs'
const PG = load('base', 'hwp')
const bytes = () => new Uint8Array(fs.readFileSync(fixture('hwp-sample.hwpx')))
const open = () => PG.formats.open('hwp-sample.hwpx', bytes())

test('문단마다 한 조각: 여러 run 은 한 조각, 탭·줄바꿈은 글자로', async () => {
  const doc = await open(), body = doc.segments.filter((s) => /^본문/.test(s.where))
  assert.deepEqual([doc.format, doc.ext, doc.canSaveSame, doc.warnings], ['hwpx', 'hwpx', true, []])
  assert.equal(body[0].text, '고객 김시험 님께 안내드립니다.')
  assert.equal(body[1].text, '이름\t김시험\n번호 010-0000-1234')
  assert.deepEqual(body.map((s) => s.where), ['본문 1번째 문단', '본문 2번째 문단', '본문 3번째 문단', '본문 4번째 문단'])
  assert.equal(new Set(doc.segments.map((s) => s.id)).size, doc.segments.length)
})
test('표: 같은 행은 같은 group, 첫 행 같은 열 글자가 label', async () => {
  const cells = (await open()).segments.filter((s) => s.group)
  assert.deepEqual(cells.map((s) => s.text), ['성명', '전화', '김시험', '010-0000-1234'])
  assert.equal(cells[0].group, cells[1].group)
  assert.equal(cells[2].group, cells[3].group)
  assert.notEqual(cells[1].group, cells[2].group)
  assert.deepEqual(cells.map((s) => s.label), [undefined, undefined, '성명', '전화'])
  assert.equal(cells[3].where, '표 1의 2행 2열')
})
test('머리말·꼬리말·각주·메모도 조각이 된다', async () => {
  const doc = await open(), at = (w) => (doc.segments.find((s) => s.where === w) || {}).text
  assert.equal(at('머리말'), '머리말 김시험')
  assert.equal(at('꼬리말'), '꼬리말 김시험')
  assert.equal(at('각주'), '각주 김시험')
  assert.equal(at('메모'), '메모 김시험')
})
test('암호가 걸린 문서(manifest 에 encryption-data)는 쉬운 안내로 거절', async () => {
  const files = (await PG.zip.read(bytes())).map((e) => ({ name: e.name, data: e.data }))
  const man = '<odf:manifest xmlns:odf="x"><odf:file-entry><odf:encryption-data/></odf:file-entry></odf:manifest>'
  files.find((f) => f.name === 'META-INF/manifest.xml').data = PG.util.encode(man)
  await assert.rejects(PG.formats.open('a.hwpx', await PG.zip.write(files)), (e) => /암호/.test(e.userMessage))
})
