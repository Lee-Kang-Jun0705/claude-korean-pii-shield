// 시험 문서 묶음의 정답표와 찾은 결과를 맞춰 보고 놓친 것·잘못 잡은 것을 센다
import { PG, corpus, answers } from './core-helper.mjs'

const hit = (f, s, e) => f.start < e && s < f.end

export function measure(name) {
  const segs = corpus(name), by = Object.fromEntries(segs.map((s) => [s.id, s]))
  const ex = answers()[name], fs = PG.core.scan(segs, { purpose: 'outside' }).findings
  const place = (x) => { const s = by[x.id].text.indexOf(x.text); return [s, s + x.text.length] }
  const missed = ex.expect.filter((x) => !fs.some((f) => f.segId === x.id && f.kind === x.kind && hit(f, ...place(x))))
  const right = (f) => ex.expect.some((x) => x.id === f.segId && x.kind === f.kind && hit(f, ...place(x)))
  const wrong = fs.filter((f) => !right(f))
  return { name, expected: ex.expect.length, missed, total: fs.length, sure: fs.filter((f) => f.sure).length,
    wrongSure: wrong.filter((f) => f.sure), wrongSoft: wrong.filter((f) => !f.sure), by }
}
