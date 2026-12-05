// 찾은 위험한 번호를 [삭제:주민등록번호] 같은 꼬리표로 바꾼다.
import { findRed } from './red'
import type { Hit } from './red'
import type { Region } from './red-intl'

export function maskRed(text: string, region: Region = 'kr'): { text: string; hits: Hit[] } {
  const hits = findRed(text, false, region)
  let out = ''
  let at = 0
  for (const hit of hits) {
    if (hit.start < at) continue
    out += `${text.slice(at, hit.start)}[삭제:${hit.label}]`
    at = hit.end
  }
  return { text: out + text.slice(at), hits }
}

// 찾은 종류를 한 줄로: '주민등록번호, 카드번호'
export function kinds(hits: Hit[]): string {
  return [...new Set(hits.map(hit => hit.label))].join(', ')
}
