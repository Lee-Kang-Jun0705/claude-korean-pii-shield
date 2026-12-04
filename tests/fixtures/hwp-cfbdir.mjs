// 시험용: 껍데기(CFB) 디렉터리 만들기. 폴더는 한 단계만, 형제는 오른쪽으로 잇는다(진짜 파일의 정렬 규칙은 따르지 않음).
export const NONE = 0xffffffff
export const END = 0xfffffffe
const name64 = (s) => {
  const b = new Uint8Array(64)
  ;[...s].forEach((c, i) => { b[2 * i] = c.charCodeAt(0); b[2 * i + 1] = c.charCodeAt(0) >> 8 })
  return b
}

// { 'A/B': 바이트 } → 항목 목록 (0번이 뿌리)
export function entries(streams) {
  const ents = [{ name: 'Root Entry', type: 5, size: 0, start: END, child: NONE, right: NONE }], top = {}
  const add = (name, type, parent, data) => {
    return ents.push({ name, type, parent, data, size: data ? data.length : 0, start: END, child: NONE, right: NONE }) - 1
  }
  Object.keys(streams).forEach((p) => {
    const [a, b] = p.split('/')
    if (b === undefined) add(a, 2, 0, streams[p])
    else { top[a] = top[a] ?? add(a, 1, 0); add(b, 2, top[a], streams[p]) }
  })
  const last = {}
  ents.forEach((e, i) => {
    if (!i) return
    if (last[e.parent] === undefined) ents[e.parent].child = i
    else ents[last[e.parent]].right = i
    last[e.parent] = i
  })
  return ents
}

// 항목 목록 → 디렉터리 섹터 바이트 (섹터 하나에 항목 4개)
export function dirBytes(ents, ss) {
  const dir = new Uint8Array(Math.ceil(ents.length / 4) * ss), dv = new DataView(dir.buffer)
  ents.forEach((e, i) => {
    const o = i * 128
    dir.set(name64(e.name), o)
    dv.setUint16(o + 64, e.name.length * 2 + 2, true)
    dir[o + 66] = e.type
    ;[[68, NONE], [72, e.right], [76, e.child], [116, e.start], [120, e.size]].forEach(([k, v]) => dv.setUint32(o + k, v, true))
  })
  return dir
}
