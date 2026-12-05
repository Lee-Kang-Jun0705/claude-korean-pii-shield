// 나라 시험 도우미: 검사 숫자를 계산해 만든 시험용 번호(지어낸 번호)와 나라를 잠깐 바꿔 보는 함수
import { PG, find } from './core-helper.mjs'

export const C = PG.core
function cnId(p) {
  const w = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2]
  return p + '10X98765432'[w.reduce((a, x, i) => a + x * Number(p[i]), 0) % 11]
}
function myNum(p) {
  let s = 0
  for (let n = 1; n <= 11; n++) s += Number(p[11 - n]) * (n <= 6 ? n + 1 : n - 5)
  return p + (s % 11 <= 1 ? 0 : 11 - (s % 11))
}
export const CN = cnId('11010519900307123')
export const MY = myNum('12345678901')
export const MY_SPLIT = MY.slice(0, 4) + '-' + MY.slice(4, 8) + '-' + MY.slice(8)
export const SSN = '212-45-6789'
export const kinds = (text, opts) => find(text, opts).map((f) => f.kind)
export const inRegion = (id, fn) => { C.setRegion(id); try { return fn() } finally { C.setRegion('kr') } }
export const K = (id, kind) => inRegion(id, () => ({ ...C.kinds[kind] }))
