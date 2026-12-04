// 옛 한글(HWP) 읽기 시험 (2): 암호·배포용·DRM 거절, 깨진 껍데기, HWPX 로 내보내기. 진짜 .hwp 파일로는 확인하지 못했다.
import test from 'node:test'
import assert from 'node:assert/strict'
import { load } from './load.mjs'
import { pack, small } from './fixtures/hwp-binmake.mjs'
const PG = load('base', 'hwp')
const open = (bytes) => PG.formats.open('샘플.hwp', bytes)

test('암호·배포용·DRM 문서는 쉬운 안내로 거절', async () => {
  for (const [props, re] of [[2, /암호/], [4, /배포용/], [0x10, /DRM/]]) {
    await assert.rejects(open(pack(props, { 0: small })), (e) => re.test(e.userMessage))
  }
})
test('깨진 껍데기는 PG.fail 로 알린다', () => {
  const ok = pack(0, { 0: small })
  assert.throws(() => PG.hwp.cfb(ok.subarray(0, 100)), (e) => /구조를 읽을 수 없습니다/.test(e.userMessage))
  assert.throws(() => PG.hwp.cfb(ok.subarray(0, 700)), (e) => !!e.userMessage)
})
test('본문 구역이 없으면 안내한다', async () => {
  const none = pack(0, {})
  await assert.rejects(open(none), (e) => /본문을 찾을 수 없습니다/.test(e.userMessage))
})
test('HWPX 로 내보내면 다시 열린다', async () => {
  const doc = await open(pack(1, { 0: small }))
  const ids = PG.formats.targets(doc).map((t) => t.id)
  assert.ok(!ids.includes('same') && ids.includes('hwpx'))
  const out = await PG.formats.save(doc, [], 'hwpx')
  const back = await PG.formats.open('x.hwpx', out.bytes)
  assert.deepEqual(back.segments.map((s) => s.text), doc.segments.map((s) => s.text))
})
