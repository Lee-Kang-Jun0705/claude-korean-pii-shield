// 위험한 번호 찾기: 주민등록번호·외국인등록번호·카드번호와 고른 나라의 신분 번호. 지킴이가 사람이 친 글과 도구 결과에서 쓴다.
import { findIntl, type Region } from './red-intl'

export type Hit = { start: number; end: number; label: string }

const RRN = /(^|[^0-9])(\d{6})([- ]?)([1-8]\d{6})(?![0-9])/g
const CARD = /(^|[^0-9])(\d{4})([- ])(\d{4})\3(\d{4})\3(\d{4})(?![0-9])/g
const WEIGHTS = [2, 3, 4, 5, 6, 7, 8, 9, 2, 3, 4, 5]

function isDate(six: string): boolean {
  const month = Number(six.slice(2, 4)), day = Number(six.slice(4, 6))
  return month >= 1 && month <= 12 && day >= 1 && day <= 31
}

// 끝자리 검사. 외국인등록번호(뒷자리가 5~8로 시작)는 2를 더한 값도 맞다고 본다.
function isChecked(d: string): boolean {
  const sum = WEIGHTS.reduce((s, w, i) => s + w * Number(d[i]), 0)
  const base = (11 - (sum % 11)) % 10
  const last = Number(d[12])
  return last === base || (Number(d[6]) >= 5 && last === (base + 2) % 10)
}

function isLuhn(d: string): boolean {
  let sum = 0
  for (let i = 0; i < d.length; i++) {
    let n = Number(d[d.length - 1 - i])
    if (i % 2 === 1) n = n * 2 > 9 ? n * 2 - 9 : n * 2
    sum += n
  }
  return sum % 10 === 0
}

// strict 면 끝자리 검사까지 맞는 번호만 잡는다(도구 결과용). 아니면 붙임표·빈칸으로 나눠 적은 번호도 잡는다(사람이 친 글용).
export function findRed(text: string, strict: boolean, region: Region = 'kr'): Hit[] {
  const hits: Hit[] = []
  for (const m of text.matchAll(RRN)) {
    const [all, lead = '', six = '', gap = '', seven = ''] = m
    const at = m.index ?? 0
    const isHit = isDate(six) && (isChecked(six + seven) || (!strict && gap !== ''))
    const label = Number(seven[0]) >= 5 ? '외국인등록번호' : '주민등록번호'
    if (isHit) hits.push({ start: at + lead.length, end: at + all.length, label })
  }
  for (const m of text.matchAll(CARD)) {
    const [all, lead = '', a = '', , b = '', c = '', d = ''] = m
    const at = m.index ?? 0
    if (isLuhn(a + b + c + d)) hits.push({ start: at + lead.length, end: at + all.length, label: '카드번호' })
  }
  hits.push(...findIntl(text, strict, region))
  return hits.sort((a, b) => a.start - b.start || b.end - a.end)
}
