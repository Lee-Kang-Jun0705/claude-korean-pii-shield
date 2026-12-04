// 실제 브라우저(크로미움·웹킷, headless, file://)로 PDF 묶음을 시험한다. 사용: node tests/pdf-browser.mjs
import { createRequire } from 'node:module'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import { launch } from './pw.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const harness = pathToFileURL(path.join(here, 'fixtures/pdf-harness.html')).href
const words = [['홍길동', 'mask', '[고객A]'], ['010-0000-1234', 'delete', '[삭제:전화번호]'], ['gildong@example.com', 'mask', '[메일1]']]
const secrets = ['홍길동', '010-0000-1234', 'gildong', 'example.com', '세종대로']
let bad = 0
const check = (ok, msg) => { console.log((ok ? 'PASS ' : 'FAIL ') + msg); if (!ok) bad++ }

for (const label of ['chromium', 'webkit']) {
  const browser = await launch(label)
  const page = await browser.newPage()
  page.on('pageerror', (e) => console.log(label, '페이지 오류:', e.message))
  page.on('request', (r) => { if (!r.url().startsWith('file:')) { console.log('바깥 요청', r.url()); bad++ } })
  await page.goto(harness)
  for (const f of ['pdf-embedded.pdf', 'pdf-cid.pdf', 'pdf-rotated.pdf', 'pdf-noText.pdf']) {
    const data = fs.readFileSync(path.join(here, 'fixtures', f)).toString('base64')
    const r = await page.evaluate(([n, d, w]) => window.runCase(n, d, w), [f, data, words])
    const out = Buffer.from(r.out, 'base64')
    const raw = out.toString('latin1')
    const has = r.texts.length > 0
    const tag = label + ' ' + f + ' '
    console.log(label, f, '조각', r.texts.length, '고친 조각', r.changed, JSON.stringify(r.texts.slice(0, 2)), r.warnings)
    check(has === !f.includes('noText'), tag + '열기: 글자 조각 ' + (has ? '있음' : '없음'))
    check(!has || r.texts.some((t) => t.includes('홍길동')), tag + '한글 글자를 읽음')
    check(r.againSegments === 0, tag + '가림 저장본을 다시 열면 글자 조각 0개 (' + r.againSegments + ')')
    check(!secrets.some((s) => raw.includes(s) || out.includes(Buffer.from(s, 'utf16le'))), tag + '저장본 바이트에 원래 글자 없음')
    check(raw.startsWith('%PDF-') && !/\/(Author|Title|Info)/.test(raw), tag + '문서 정보 없음, ' + out.length + '바이트')
    for (const [k, v] of [['', r.out], ['export-', r.exported]]) fs.writeFileSync(path.join(os.tmpdir(), label + '-' + k + f), Buffer.from(v, 'base64'))
  }
  const exp = Buffer.from(await page.evaluate(() => window.runExport()), 'base64')
  check((exp.toString('latin1').match(/\/Type \/Page /g) || []).length > 1, label + ' 긴 글 내보내기: 여러 쪽 (' + exp.length + '바이트)')
  fs.writeFileSync(path.join(os.tmpdir(), label + '-long.pdf'), exp)
  await browser.close()
}
console.log(bad ? '실패 ' + bad + '건' : '모두 통과')
process.exit(bad ? 1 : 0)
