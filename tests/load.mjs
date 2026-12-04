// 시험용: 브라우저와 같은 순서로 묶음을 불러온다. 사용: await load('base', 'core')
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const require = createRequire(import.meta.url)
const jsDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'web', 'js')
const loaded = new Set()

export function load(...areas) {
  for (const area of areas) {
    if (loaded.has(area)) continue
    loaded.add(area)
    globalThis.PG_FILES = []
    require(path.join(jsDir, area, '_files.js'))
    for (const f of globalThis.PG_FILES) require(path.join(jsDir, f))
  }
  return globalThis.PG
}

export const fixture = (name) => path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures', name)
