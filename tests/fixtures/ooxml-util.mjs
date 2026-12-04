// 시험 도우미: 진짜 파일 읽기, 저장 결과의 모든 항목 뒤져 보기, 파이썬으로 모양 확인, 손으로 docx 만들기
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { load, fixture } from '../load.mjs'

export const PG = load('base', 'ooxml')
const here = path.dirname(fileURLToPath(import.meta.url))
export const seg = (doc, id) => doc.segments.find((s) => s.id === id)
export const openFix = (ext, name = 'ooxml-sample') => PG.formats.open(name + '.' + ext, new Uint8Array(fs.readFileSync(fixture(name + '.' + ext))))
export const entries = (bytes) => PG.zip.read(bytes)
export const part = async (bytes, name) => PG.util.decode((await entries(bytes)).find((e) => e.name === name).data)

// 조각 글자 안의 from 을 to 로 바꾼 변경 한 건 (edits 포함)
export function edit(s, from, to, action = 'mask') {
  const start = s.text.indexOf(from)
  return { segId: s.id, text: s.text.replace(from, () => to), edits: [{ start, end: start + from.length, text: to, action }] }
}
// 모든 조각에서 words 의 낱말을 모두 [가림] 으로 바꾼 변경 목록
export function maskAll(doc, words) {
  const re = new RegExp(words.join('|'), 'g')
  return doc.segments.filter((s) => re.test((re.lastIndex = 0, s.text))).map((s) => {
    const edits = [...s.text.matchAll(re)].map((m) => ({ start: m.index, end: m.index + m[0].length, text: '[가림]', action: 'mask' }))
    return { segId: s.id, text: s.text.replace(re, '[가림]'), edits }
  })
}
// 저장한 꾸러미 항목 이름과 내용 어디에도 words 가 없는지: 찾은 곳 목록
export async function leaks(bytes, words) {
  const found = []
  for (const e of await entries(bytes)) {
    for (const w of words) if (e.name.includes(w) || Buffer.from(e.data).includes(Buffer.from(w))) found.push(e.name + ' ← ' + w)
  }
  return found
}
// 저장 결과를 파이썬 zipfile·XML 파서·python-docx/openpyxl/python-pptx 로 읽어 본다 → 'ok ...' 한 줄
export function pyCheck(bytes, ext) {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'pg-ox-')), 'out.' + ext)
  fs.writeFileSync(file, bytes)
  return execFileSync('python3', ['-I', path.join(here, 'ooxml-check.py'), file, ext]).toString().trim()
}
// 손으로 만든 docx: body 는 <w:body> 안쪽, extra 는 { '항목 이름': 'xml 글자' }
export async function makeDocx(body, extra = {}) {
  const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"'
  const files = { '[Content_Types].xml': '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"/>',
    'word/document.xml': '<w:document ' + W + '><w:body>' + body + '</w:body></w:document>', ...extra }
  return PG.zip.write(Object.entries(files).map(([name, text]) => ({ name, data: PG.util.encode(text) })))
}
