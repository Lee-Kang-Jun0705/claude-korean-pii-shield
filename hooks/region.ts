// 따를 나라 고르기: /pii-shield 나라 <이름>. 고른 나라는 세션을 넘어 남고, 지킴이와 검사 화면이 함께 쓴다.
import type { EngineInterface } from 'claude-code'

import type { Region } from './red-intl'

const NAMES: Record<Region, string> = {
  kr: '한국(개인정보 보호법)',
  us: '미국 캘리포니아(CCPA)',
  eu: '유럽연합(GDPR)',
  jp: '일본(개인정보보호법·마이넘버법)',
  cn: '중국(개인정보보호법)',
}
const ALIAS: Record<string, Region> = {
  kr: 'kr', 한국: 'kr', korea: 'kr', us: 'us', 미국: 'us', 캘리포니아: 'us', usa: 'us', eu: 'eu', 유럽: 'eu', 유럽연합: 'eu',
  gdpr: 'eu', jp: 'jp', 일본: 'jp', japan: 'jp', cn: 'cn', 중국: 'cn', china: 'cn',
}
const HOW = '/pii-shield 나라 한국|미국|유럽|일본|중국'

export function regionName(region: Region): string {
  return NAMES[region]
}

export async function getRegion($: EngineInterface): Promise<Region> {
  const saved = await $.store.get('region')
  return typeof saved === 'string' && saved in NAMES ? (saved as Region) : 'kr'
}

// '나라 일본' 이면 나라를 바꾸고 알림 글을 돌려준다. 나라 명령이 아니면 undefined
export async function regionCommand($: EngineInterface, arg: string): Promise<string | undefined> {
  const m = /^(?:나라|region)(?:\s+(\S+))?$/i.exec(arg)
  if (!m) return undefined
  if (!m[1]) return `지금 나라: ${regionName(await getRegion($))}. 바꾸려면 ${HOW}`
  const pick = ALIAS[m[1].toLowerCase()]
  if (!pick) return `모르는 나라입니다: ${m[1]}. ${HOW}`
  await $.store.set('region', pick)
  return `따를 나라를 ${regionName(pick)}(으)로 바꿨습니다. 새로 여는 검사 화면도 이 나라로 열립니다.`
}
