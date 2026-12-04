// 한글(HWPX) 내보내기 시험: 새 HWPX 를 만들어 스킬의 validate.py·text_extract.py 로 확인한다 (한글 프로그램으로는 열어 보지 못했다)
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { load, fixture } from './load.mjs'
import { redact, LEAK } from './fixtures/hwp-redact.mjs'
const PG = load('base', 'hwp')
const SK = path.join(os.homedir(), '.claude/skills/hwpx/scripts')
const py = (script, bytes) => {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'hwp-')), 'out.hwpx')
  fs.writeFileSync(f, bytes)
  return execFileSync('python3', [path.join(SK, script), f], { encoding: 'utf8' })
}
const seg = (id, text, group) => ({ id, text, where: id, group })

test('txt 조각 → HWPX: validate 통과, 글자·탭·줄바꿈·특수문자가 그대로 나온다', async () => {
  const segs = [seg('a', '첫 줄'), seg('b', '열1', 'g'), seg('c', '열2', 'g'), seg('d', '줄\n바꿈 & <기호>'), seg('e', '')]
  const out = await PG.formats.save({ segments: segs, ext: 'txt', canSaveSame: true, internal: {} }, [], 'hwpx')
  assert.equal(out.ext, 'hwpx')
  assert.ok(out.warnings.length >= 1)
  assert.match(py('validate.py', out.bytes), /VALID/)
  assert.equal(py('text_extract.py', out.bytes).trim(), '첫 줄\n열1\t열2\n줄\n바꿈 & <기호>')
})
test('hwpx 문서를 가려서 내보내면 원래 글자가 어디에도 없다', async () => {
  const doc = await PG.formats.open('s.hwpx', new Uint8Array(fs.readFileSync(fixture('hwp-sample.hwpx'))))
  const out = await PG.formats.save(doc, redact(doc), 'hwpx')
  const ents = await PG.zip.read(out.bytes)
  assert.deepEqual(ents.map((e) => e.name).slice(0, 2), ['mimetype', 'version.xml'])
  assert.equal(ents[0].stored, true)
  assert.ok(ents.every((e) => !LEAK.test(PG.util.decode(e.data))))
  assert.match(py('validate.py', out.bytes), /VALID/)
  const text = py('text_extract.py', out.bytes)
  assert.ok(text.includes('고객 [이름] 님께') && text.includes('성명\t전화') && !LEAK.test(text))
})
