// 다른 나라 신분 번호 찾기(지킴이용): 중국 신분증번호는 어느 나라든, 미국 사회보장번호는 미국, 일본 마이넘버는 일본을 골랐을 때만.
import type { Hit } from './red'

export type Region = 'kr' | 'us' | 'eu' | 'jp' | 'cn'

const CNID = /(^|[^0-9A-Za-z])(\d{17}[\dXx])(?![0-9A-Za-z])/g
const SSN = /(^|[^0-9])(\d{3})([- ])(\d{2})\3(\d{4})(?![0-9])/g
const MYNUM = /(^|[^0-9])(\d{4})([- ]?)(\d{4})\3(\d{4})(?![0-9])/g
const CN_W = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2]

// 중국 신분증번호: 끝자리 검사(GB 11643)와 달·날
function cnOk(d: string): boolean {
  const sum = CN_W.reduce((s, w, i) => s + w * Number(d[i]), 0)
  const month = Number(d.slice(10, 12))
  const day = Number(d.slice(12, 14))
  return '10X98765432'[sum % 11] === d[17]?.toUpperCase() && month >= 1 && month <= 12 && day >= 1 && day <= 31
}

// 마이넘버 끝자리: 앞 11자리에 오른쪽부터 2~7, 2~6 을 곱해 더한 값으로 정한다
function myOk(d: string): boolean {
  let sum = 0
  for (let n = 1; n <= 11; n++) sum += Number(d[11 - n]) * (n <= 6 ? n + 1 : n - 5)
  const r = sum % 11
  return Number(d[11]) === (r <= 1 ? 0 : 11 - r)
}

// 매기지 않는 사회보장번호(앞 000·666·900번대, 가운데 00, 끝 0000)는 뺀다
function ssnOk(a: string, b: string, c: string): boolean {
  return !/^(?:000|666|9)/.test(a) && b !== '00' && c !== '0000'
}

// strict(도구 결과용)면 마이넘버는 줄표나 빈칸으로 나눠 적은 것만 잡는다(아무 12자리 숫자를 막지 않으려고)
export function findIntl(text: string, strict: boolean, region: Region): Hit[] {
  const hits: Hit[] = []
  const add = (m: RegExpMatchArray, label: string): void => {
    const at = m.index ?? 0
    hits.push({ start: at + (m[1] ?? '').length, end: at + m[0].length, label })
  }
  for (const m of text.matchAll(CNID)) if (cnOk(m[2] ?? '')) add(m, '중국 신분증번호')
  if (region === 'us') for (const m of text.matchAll(SSN)) if (ssnOk(m[2] ?? '', m[4] ?? '', m[5] ?? '')) add(m, '미국 사회보장번호')
  if (region !== 'jp') return hits
  for (const m of text.matchAll(MYNUM)) {
    if (myOk((m[2] ?? '') + (m[4] ?? '') + (m[5] ?? '')) && (!strict || m[3] !== '')) add(m, '일본 개인번호')
  }
  return hits
}
