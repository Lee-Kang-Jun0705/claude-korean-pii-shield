// 찾은 위험한 번호를 [삭제:주민등록번호] 같은 꼬리표로 바꾼다. 꼬리표 말은 고른 나라를 따른다(영어는 [deleted:…]).
import { kindsText, langOf, msg } from './i18n'
import type { Lang } from './i18n'
import { findRed } from './red'
import type { Hit } from './red'
import type { Region } from './red-intl'

export function maskRed(text: string, region: Region = 'kr'): { text: string; hits: Hit[] } {
  const hits = findRed(text, false, region)
  const l = langOf(region)
  let out = ''
  let at = 0
  for (const hit of hits) {
    if (hit.start < at) continue
    out += `${text.slice(at, hit.start)}[${msg(l, 'del')}:${kindsText(l, [hit.label])}]`
    at = hit.end
  }
  return { text: out + text.slice(at), hits }
}

// 찾은 종류를 한 줄로: '주민등록번호, 카드번호' (그 말의 이름으로)
export function kinds(hits: Hit[], l: Lang): string {
  return kindsText(l, hits.map(hit => hit.label))
}
