// 브라우저 시험용: 맞는 판의 playwright 를 찾아 브라우저를 연다
// 찾는 곳: 지금 폴더의 node_modules, ~/.claude/node_modules, PW_DIRS 에 적은 폴더(여럿이면 : 또는 ; 로 나눔)
import { createRequire } from 'node:module'
import os from 'node:os'
import path from 'node:path'

const extra = (process.env.PW_DIRS || '').split(path.delimiter).filter(Boolean)
const homes = [path.join(process.cwd(), 'node_modules'), path.join(os.homedir(), '.claude/node_modules'), ...extra]
const libs = homes.flatMap((h) => {
  try { return [createRequire(path.join(h, 'x.js'))('playwright')] } catch { return [] }
})

export async function launch(name) {
  for (const lib of libs) {
    try { return await lib[name].launch({ headless: true }) } catch { /* 다음 판 */ }
  }
  throw new Error(name + ' 을 열 수 없습니다. npm i playwright 뒤 npx playwright install 을 해 주세요')
}
