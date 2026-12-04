// 시험 도우미: PG.core 를 불러오고, 한 줄 찾기와 지어낸 시험 문서 묶음을 읽는다
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { load } from '../load.mjs'

const dir = path.dirname(fileURLToPath(import.meta.url))
export const PG = load('base', 'core')
export const seg = (text, o = {}) => ({ id: 's1', where: '시험', text, ...o })
export const find = (text, opts) => PG.core.scan([seg(text)], opts || {}).findings
export const has = (text, kind, sub) => find(text).some((f) => f.kind === kind && (!sub || f.text.includes(sub)))
export const kindsOf = (text) => find(text).map((f) => f.kind)

// 글 문서는 줄마다 조각 L1, L2 ... / 표(csv)는 칸마다 조각 r1c0 ... (머리글이 label, 같은 줄이 group)
export function corpus(name) {
  const rows = fs.readFileSync(path.join(dir, name), 'utf8').split('\n').filter((l) => l.trim())
  if (!name.endsWith('.csv')) return rows.map((t, i) => seg(t, { id: 'L' + (i + 1), where: (i + 1) + '째 줄' }))
  const head = rows[0].split(',')
  return rows.slice(1).flatMap((r, i) => r.split(',').map((t, j) => seg(t, { id: 'r' + (i + 1) + 'c' + j, group: 'row' + (i + 1),
    label: head[j], where: (i + 2) + '행 ' + head[j] })))
}
export const answers = () => JSON.parse(fs.readFileSync(path.join(dir, 'core-answers.json'), 'utf8'))
