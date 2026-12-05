// 머리글의 나라 칸을 여러 번 바꿔도 탭·머리글·바닥글이 고른 말로 바뀌는지 본다 (영어→일본어처럼 말끼리 바꿀 때 영어로 남던 결함)
// 사용: node tests/lang-browser.mjs
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import { launch } from './pw.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const app = pathToFileURL(path.join(here, '../web/index.html')).href
const KO = ['개인정보 가림막', '파일 검사', '이름 되살리기', '사용설명서', '자동 검사는 놓칠 수 있습니다.']
const SEL = ['header h1', '#tab-check', '#tab-restore', '#tab-guide', 'footer b']
let bad = 0
const check = (ok, msg) => { console.log((ok ? 'PASS ' : 'FAIL ') + msg); if (!ok) bad++ }

for (const label of ['chromium', 'webkit']) {
  const browser = await launch(label)
  const page = await browser.newPage()
  page.on('pageerror', (e) => { console.log(label, '페이지 오류:', e.message); bad++ })
  await page.goto(app)
  await page.evaluate(() => localStorage.removeItem('pg-region'))
  await page.reload()
  for (const r of ['us', 'jp', 'cn', 'eu', 'kr', 'jp']) {
    await page.selectOption('#top-region', r)
    const want = await page.evaluate((ko) => ko.map((s) => globalThis.PG.i18n.t(s)), KO)
    const got = await Promise.all(SEL.map((s) => page.locator(s).innerText()))
    const ok = got.every((g, i) => g.trim() === want[i])
    check(ok, label + ' ' + r + ': ' + got.join(' / '))
  }
  await browser.close()
}
console.log(bad ? '실패 ' + bad + '건' : '모두 통과')
process.exit(bad ? 1 : 0)
