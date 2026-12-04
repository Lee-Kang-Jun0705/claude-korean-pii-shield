// 「사용설명서」 탭을 크로미움·웹킷 file:// 로 열어 본다: 장이 다 나오는지, 그림이 다 열리는지, PDF 가 받아지는지.
// 사용: node tests/guide-browser.mjs
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import { launch } from './pw.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const app = pathToFileURL(path.join(here, '../web/index.html')).href
const pdfs = fs.readdirSync(path.join(here, '../web/guide')).filter((f) => f.endsWith('.pdf'))
let bad = 0
const check = (ok, msg) => { console.log((ok ? 'PASS ' : 'FAIL ') + msg); if (!ok) bad++ }
const widths = () => Promise.all([...document.querySelectorAll('#view img')].map((i) => i.decode().then(() => i.naturalWidth, () => 0)))

for (const label of ['chromium', 'webkit']) {
  const browser = await launch(label)
  const page = await (await browser.newContext({ acceptDownloads: true })).newPage()
  page.on('pageerror', (e) => { console.log(label, '페이지 오류:', e.message); bad++ })
  page.on('request', (r) => { if (!/^(file|blob|data):/.test(r.url())) { console.log('바깥 요청', r.url()); bad++ } })
  await page.goto(app)
  await page.click('#tab-guide')
  const pages = await page.locator('.g-page').count()
  const imgs = await page.evaluate(widths)
  check(pages >= 10, label + ' 설명서 장 ' + pages + '개')
  check(imgs.length >= 9 && imgs.every((w) => w > 0), label + ' 그림 ' + imgs.length + '개 모두 열림')
  const link = page.getByRole('link', { name: '사용설명서 PDF 받기' })
  // 크로미움은 바로 내려받고, 웹킷은 새 창에 PDF 를 연다(검사 화면은 그대로 남는다)
  const head = async (d) => fs.readFileSync(await d.path()).subarray(0, 5).toString() + d.suggestedFilename()
  const saved = page.waitForEvent('download').then(head)
  const opened = page.context().waitForEvent('page').then(async (p) => { await p.waitForLoadState(); return 'open ' + decodeURI(p.url()) })
  const [how] = await Promise.all([Promise.race([saved, opened]), link.click()])
  check(pdfs.length === 1 && (how === '%PDF-' + pdfs[0] || how.endsWith('/guide/' + pdfs[0])), label + ' PDF: ' + how.split('/').pop())
  check(page.url().endsWith('index.html'), label + ' 검사 화면이 그대로 남음')
  await page.click('#tab-check')
  check(await page.locator('.drop').count() === 1, label + ' 파일 검사 탭으로 돌아옴')
  await browser.close()
}
console.log(bad ? '실패 ' + bad + '건' : '모두 통과')
process.exit(bad ? 1 : 0)
