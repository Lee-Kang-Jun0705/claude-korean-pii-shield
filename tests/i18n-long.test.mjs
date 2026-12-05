// 번역 엔진: 아주 긴 글도 곧바로 끝나고, 짧은 글은 그대로 옮긴다
import test from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
globalThis.PG = globalThis.PG || {}
require('../web/js/i18n/i18n.js')
require('../web/js/i18n/en-1.js')
const I = globalThis.PG.i18n

test('같은 낱말이 되풀이되는 긴 글도 곧바로 끝난다', () => {
  I.lang = 'en'
  for (const s of [('표 1 가나 ').repeat(3000) + '번째 줄', ('표 가 ').repeat(5000), ('1번째 줄 ').repeat(3000)]) {
    const t0 = Date.now()
    I.t(s)
    assert.ok(Date.now() - t0 < 1000, s.slice(0, 10) + ' 이 ' + (Date.now() - t0) + 'ms 걸림')
  }
})

test('짧은 글의 자리표시 번역은 그대로 된다', () => {
  I.lang = 'en'
  assert.equal(I.t('조각 5곳을 되살린 파일을 내려받았습니다.'), 'Downloaded the file with 5 pieces restored.')
  I.lang = 'ko'
})
