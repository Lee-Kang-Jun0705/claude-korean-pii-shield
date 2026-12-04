import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { load, fixture } from './load.mjs'

const { pdf } = load('base', 'pdf')
const jpeg = new Uint8Array(fs.readFileSync(fixture('pdf-tiny.jpg')))
const tool = (cmd) => { try { execFileSync('which', [cmd], { stdio: 'ignore' }); return true } catch { return false } }
const pages = [{ w: 595, h: 842, pw: 16, ph: 8, jpeg }, { w: 842, h: 595.5, pw: 16, ph: 8, jpeg }, { w: 300, h: 300, pw: 16, ph: 8, jpeg }]

test('PDF 쓰기: 쪽마다 그림 하나뿐인 구조이고 문서 정보·글자가 없다', () => {
  const raw = Buffer.from(pdf.write(pages)).toString('latin1')
  assert.ok(raw.startsWith('%PDF-1.4') && raw.trimEnd().endsWith('%%EOF'))
  assert.equal(raw.match(/\/Type \/Page /g).length, 3)
  assert.equal(raw.match(/\/DCTDecode/g).length, 3)
  assert.ok(!/\/(Info|Author|Title|Font|ToUnicode|Producer)/.test(raw))
})

test('PDF 쓰기: 옮겨 적은 xref 위치가 실제 객체 위치와 맞다', () => {
  const raw = Buffer.from(pdf.write(pages)).toString('latin1')
  const at = Number(/startxref\n(\d+)/.exec(raw)[1])
  assert.ok(raw.startsWith('xref', at))
  const rows = raw.slice(at).split('\n').slice(2).filter((l) => / n $/.test(l))
  rows.forEach((l, i) => assert.ok(raw.startsWith((i + 1) + ' 0 obj', Number(l.slice(0, 10))), (i + 1) + '번 객체 위치'))
  assert.equal(rows.length, 2 + 3 * 3)
})

test('PDF 쓰기: 이 맥의 qpdf·pdfinfo·pdftotext 로 읽어 쪽 수·크기를 확인한다', { skip: !tool('qpdf') || !tool('pdfinfo') }, () => {
  const file = path.join(os.tmpdir(), 'pg-pdf-write-test.pdf')
  fs.writeFileSync(file, pdf.write(pages))
  const check = execFileSync('qpdf', ['--check', file]).toString()
  assert.match(check, /No syntax or stream encoding errors found/)
  const info = execFileSync('pdfinfo', ['-f', '1', '-l', '3', file]).toString()
  assert.match(info, /Pages:\s+3/)
  assert.match(info, /Page\s+2 size:\s+842 x 595\.5 pts/)
  assert.doesNotMatch(info, /Title|Author|Producer/)
  if (tool('pdftotext')) assert.equal(execFileSync('pdftotext', [file, '-']).toString().trim(), '')
  fs.rmSync(file)
})
