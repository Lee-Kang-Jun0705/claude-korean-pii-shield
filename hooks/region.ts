// 따를 나라 고르기: /pii-shield 나라 <이름>. 고른 나라는 세션을 넘어 남고, 지킴이와 검사 화면이 함께 쓴다.
import type { EngineInterface } from 'claude-code'

import { isRegion, langOf, msg, regionName } from './i18n'
import type { Region } from './red-intl'

const ALIAS: Record<string, Region> = {
  kr: 'kr', 한국: 'kr', korea: 'kr', us: 'us', 미국: 'us', 캘리포니아: 'us', usa: 'us', eu: 'eu', 유럽: 'eu', 유럽연합: 'eu',
  gdpr: 'eu', jp: 'jp', 일본: 'jp', japan: 'jp', cn: 'cn', 중국: 'cn', china: 'cn',
}

export async function getRegion($: EngineInterface): Promise<Region> {
  const saved = await $.store.get('region')
  return isRegion(saved) ? saved : 'kr'
}

// '나라 일본' 이면 나라를 바꾸고 알림 글을 돌려준다(바꾼 뒤의 말로). 나라 명령이 아니면 undefined
export async function regionCommand($: EngineInterface, arg: string): Promise<string | undefined> {
  const m = /^(?:나라|region)(?:\s+(\S+))?$/i.exec(arg)
  if (!m) return undefined
  const now = await getRegion($)
  if (!m[1]) return msg(langOf(now), 'regionNow', { region: regionName(langOf(now), now) })
  const pick = ALIAS[m[1].toLowerCase()]
  if (!pick) return msg(langOf(now), 'regionBad', { arg: m[1] })
  await $.store.set('region', pick)
  return msg(langOf(pick), 'regionSet', { region: regionName(langOf(pick), pick) })
}
