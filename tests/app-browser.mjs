// 실제 앱(web/index.html)을 크로미움·웹킷 file:// 로 열어 형식마다 넣기→AI 에 넣음→추천대로→만들기→받기를 돌린다.
// 받은 파일 안에 원래 값이 남았는지, 바깥 요청이 있었는지 본다. 사용: node tests/app-browser.mjs
import { createRequire } from 'node:module'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import { launch } from './pw.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const app = pathToFileURL(path.join(here, '../web/index.html')).href
const FILES = ['core-corpus-1.txt', 'core-corpus-3.csv', 'ooxml-sample.docx', 'ooxml-sample.xlsx', 'ooxml-shared.xlsx',
  'ooxml-sample.pptx', 'hwp-sample.hwpx', 'pdf-cid.pdf']
const out = fs.mkdtempSync(path.join(os.tmpdir(), 'pg-app-'))
const textOf = (f) => (/\.(docx|xlsx|pptx|hwpx)$/.test(f) ? execFileSync('unzip', ['-p', f]).toString('utf8')
  : f.endsWith('.pdf') ? execFileSync('pdftotext', [f, '-']).toString('utf8') : fs.readFileSync(f, 'utf8'))
let bad = 0
const check = (ok, msg) => { console.log((ok ? 'PASS ' : 'FAIL ') + msg); if (!ok) bad++ }

async function one(page, label, f) {
  await page.goto(app)
  await page.setInputFiles('#pick', path.join(here, 'fixtures', f))
  await page.locator('button.choice').nth(2).click()
  await page.getByText('3. 찾은 결과입니다').waitFor()
  const all = page.getByText(/모두 추천대로/)
  if (await all.count()) await all.click()
  const olds = await page.evaluate(() => PG.app.state.items[0].scan.findings.filter((x) => x.action !== 'keep').map((x) => x.text))
  await page.getByText('이대로 가린 문서 만들기').click()
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByText('가린 문서 받기').click()])
  const saved = path.join(out, label + '-' + dl.suggestedFilename())
  await dl.saveAs(saved)
  const left = olds.filter((o) => o.length > 1 && textOf(saved).includes(o))
  check(olds.length > 0 && left.length === 0, label + ' ' + f + ' 찾은 ' + olds.length + '곳, 받은 파일에 남은 원래 값 ' + JSON.stringify(left))
}

for (const label of ['chromium', 'webkit']) {
  const browser = await launch(label)
  const page = await (await browser.newContext({ acceptDownloads: true })).newPage()
  page.on('pageerror', (e) => { console.log(label, '페이지 오류:', e.message); bad++ })
  page.on('request', (r) => { if (!r.url().startsWith('file:') && !r.url().startsWith('blob:')) { console.log('바깥 요청', r.url()); bad++ } })
  for (const f of FILES) await one(page, label, f).catch((e) => check(false, label + ' ' + f + ' ' + e.message.split('\n')[0]))
  await browser.close()
}
console.log('받은 파일:', out, bad ? '실패 ' + bad + '건' : '모두 통과')
process.exit(bad ? 1 : 0)
