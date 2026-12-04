// 옛 한글(HWP) 읽기 시험 (1): 껍데기(CFB)·레코드를 시험 안에서 직접 만들어 읽는다. 진짜 .hwp 파일로는 확인하지 못했다.
import test from 'node:test'
import assert from 'node:assert/strict'
import zlib from 'node:zlib'
import { load } from './load.mjs'
import { pack, small, WARN, ch, units, para } from './fixtures/hwp-binmake.mjs'
const PG = load('base', 'hwp')
const open = (bytes) => PG.formats.open('샘플.hwp', bytes)

test('압축된 문서(작은 스트림): 제어 문자는 건너뛰고 문단마다 한 조각', async () => {
  const doc = await open(pack(1, { 0: small }))
  assert.deepEqual(doc.segments.map((s) => s.text), ['안녕 김시험', '본문끝', '가\t나\n다\u00ad\u00a0라'])
  assert.deepEqual(doc.segments.map((s) => s.where), ['1번째 문단', '2번째 문단', '3번째 문단'])
  assert.equal(doc.segments[0].id, 'P0')
  assert.deepEqual([doc.format, doc.ext, doc.canSaveSame, doc.warnings], ['hwp', 'hwpx', false, [WARN]])
})
test('안 압축 문서: 4095바이트 넘는 레코드, 일반 섹터 스트림, 구역 번호 순서', async () => {
  const doc = await open(pack(0, { 10: para(units('열번째')), 2: para(units('큰'.repeat(3000))) }))
  assert.deepEqual(doc.segments.map((s) => s.text), ['큰'.repeat(3000), '열번째'])
  assert.equal(doc.segments[1].where, '2번째 문단')
})
test('압축 + 압축 뒤에도 큰 구역(일반 섹터)', async () => {
  let x = 12345, t = ''
  for (let i = 0; i < 4000; i++) { x = (x * 1103515245 + 12345) % 2147483648; t += ch(0xac00 + (x >> 8) % 11000) }
  assert.ok(zlib.deflateRawSync(para(units(t))).length > 4096)
  const doc = await open(pack(1, { 0: para(units(t)), 1: small }))
  assert.equal(doc.segments[0].text, t)
  assert.equal(doc.segments.length, 4)
})
