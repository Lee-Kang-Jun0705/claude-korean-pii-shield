// 시험용: 조각 글자에서 지어낸 이름·번호·메일을 찾아 가린 changed 목록을 만든다 (edits 는 원래 글자 기준, 겹치지 않음).
const RE = /김시험|010-0000-1234|test@example\.com/g
const MASK = { 김시험: '[이름]', '010-0000-1234': '[전화]', 'test@example.com': '[메일]' }

export const LEAK = /김시험|010-0000-1234|test@example\.com/
export function redact(doc) {
  const changed = []
  doc.segments.forEach((s) => {
    const edits = []
    let text = '', at = 0
    for (const m of s.text.matchAll(RE)) {
      edits.push({ start: m.index, end: m.index + m[0].length, text: MASK[m[0]], action: 'mask' })
      text += s.text.slice(at, m.index) + MASK[m[0]]
      at = m.index + m[0].length
    }
    if (edits.length) changed.push({ segId: s.id, text: text + s.text.slice(at), edits })
  })
  return changed
}
