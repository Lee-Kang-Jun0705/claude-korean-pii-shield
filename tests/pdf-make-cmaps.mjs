// 한국어 글꼴에 필요한 CMap(bcmap)을 자바스크립트 자료 파일(web/vendor/cmaps.js)로 묶는 도구.
// 사용: node tests/pdf-make-cmaps.mjs <pdfjs-dist 3.11.174 꾸러미의 cmaps 폴더>
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const dir = process.argv[2]
if (!dir) throw new Error('cmaps 폴더 경로를 주세요.')
const out = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'web', 'vendor', 'cmaps.js')
const want = /^(Adobe-Korea1-.*|KSC.*|UniKS-.*)\.bcmap$/
const names = fs.readdirSync(dir).filter((f) => want.test(f)).sort()
const lines = names.map((f) => {
  const b64 = fs.readFileSync(path.join(dir, f)).toString('base64')
  return JSON.stringify(f.replace(/\.bcmap$/, '')) + ': "' + b64 + '",'
})
const head = '// pdf.js 3.11.174 의 한국어 CMap 모음 (Apache-2.0, README.md 참고). 만든 도구: tests/pdf-make-cmaps.mjs\n'
fs.writeFileSync(out, head + 'globalThis.PG_CMAPS = {\n' + lines.join('\n') + '\n};\n')
console.log(names.length + '개 →', out)
