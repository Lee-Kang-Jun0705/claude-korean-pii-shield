// 안내 글의 말: 고른 나라(region)에 따라 한국어·영어·일본어·중국어로 나온다. 글 표는 i18n-ko/en/ja/zh.ts 에 있다.
import type { EngineInterface } from 'claude-code'

import { en } from './i18n-en'
import { ja } from './i18n-ja'
import { ko } from './i18n-ko'
import { zh } from './i18n-zh'
import type { Region } from './red-intl'

export type Lang = 'ko' | 'en' | 'ja' | 'zh'
type Key = Exclude<keyof typeof ko, 'regions' | 'kinds'>
const LANG: Record<Region, Lang> = { kr: 'ko', us: 'en', eu: 'en', jp: 'ja', cn: 'zh' }
const TABLES: Record<Lang, typeof ko> = { ko, en, ja, zh }

export const isRegion = (value: unknown): value is Region => typeof value === 'string' && Object.hasOwn(LANG, value)
export const langOf = (region: Region): Lang => LANG[region]

// 저장된 나라에 맞는 말. 읽지 못하거나 아직 안 골랐으면 한국어
export async function lang($: EngineInterface): Promise<Lang> {
  try {
    const saved = await $.store.get('region')
    return isRegion(saved) ? LANG[saved] : 'ko'
  } catch {
    return 'ko'
  }
}

// 글 하나를 꺼내 {자리}를 채운다. 자리 이름이 표에 있으면 그 글(예: {name}), 아니면 vars 에서 가져온다.
export function msg(l: Lang, key: Key, vars: Record<string, string | number> = {}): string {
  const table: Record<string, unknown> = TABLES[l]
  return String(table[key]).replace(/\{(\w+)\}/g, (all, k: string) => {
    const v = vars[k] ?? table[k]
    return typeof v === 'string' || typeof v === 'number' ? String(v) : all
  })
}

export const regionName = (l: Lang, region: Region): string => TABLES[l].regions[region]

// 번호 종류(red.ts 가 돌려주는 한국어 이름)를 그 말의 이름으로. 모르는 종류는 그대로
export function kindsText(l: Lang, labels: string[]): string {
  const table = TABLES[l]
  return [...new Set(labels.map(label => table.kinds[label] ?? label))].join(table.sep)
}
