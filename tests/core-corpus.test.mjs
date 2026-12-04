// 지어낸 시험 문서 묶음으로 놓친 비율과 잘못 잡은 비율을 재서 출력한다. 정답표: fixtures/core-answers.json
import test from 'node:test'
import assert from 'node:assert/strict'
import { measure } from './fixtures/core-measure.mjs'

const NAMES = ['core-corpus-1.txt', 'core-corpus-2.txt', 'core-corpus-3.csv', 'core-corpus-4.txt', 'core-corpus-5.txt']
const pct = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : 0) + '%'
const show = (r) => r.map((f) => f.kind + ':' + JSON.stringify(f.text)).join(' ')
const all = NAMES.map(measure)

test('문서마다 놓친 것·잘못 잡은 것을 출력한다', () => {
  for (const r of all) {
    console.log('[' + r.name + '] 정답 ' + r.expected + '건 중 놓침 ' + r.missed.length + ' (' + pct(r.missed.length, r.expected) + ')')
    console.log('  찾은 ' + r.total + '건 중 확실한데 틀림 ' + r.wrongSure.length + ' · 확인필요로 올라온 오탐 ' + r.wrongSoft.length)
    if (r.missed.length) console.log('  놓침: ' + r.missed.map((x) => x.kind + ':' + JSON.stringify(x.text)).join(' '))
    if (r.wrongSure.length) console.log('  확실한데 틀림: ' + show(r.wrongSure))
    if (r.wrongSoft.length) console.log('  확인필요 오탐: ' + show(r.wrongSoft))
  }
  assert.ok(all.every((r) => r.expected >= 0))
})

test('전체 놓친 비율·잘못 잡은 비율이 경계 안에 있다', () => {
  const sum = (k) => all.reduce((n, r) => n + (typeof r[k] === 'number' ? r[k] : r[k].length), 0)
  const miss = sum('missed') / sum('expected'), wrong = sum('wrongSure') / sum('sure')
  console.log('[전체] 놓친 비율 ' + pct(sum('missed'), sum('expected')) + ' (' + sum('missed') + '/' + sum('expected') + ')'
    + ' · 확실한데 틀린 비율 ' + pct(sum('wrongSure'), sum('sure')) + ' (' + sum('wrongSure') + '/' + sum('sure') + ')'
    + ' · 확인필요 오탐 ' + sum('wrongSoft') + '건')
  assert.ok(miss <= 0.25, '놓친 비율이 25%를 넘었다: ' + miss)
  assert.ok(wrong <= 0.1, '확실한데 틀린 비율이 10%를 넘었다: ' + wrong)
})
