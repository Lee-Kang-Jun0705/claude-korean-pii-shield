// 시험용: 이진 한글 파일의 껍데기(CFB 3판, 512바이트 섹터)를 메모리에서 만든다. 섹터 128개(FAT 한 칸) 안에서만 쓴다.
import { entries, dirBytes, NONE, END } from './hwp-cfbdir.mjs'
const SS = 512
const pad = (u, n) => { const o = new Uint8Array(Math.ceil(Math.max(u.length, 1) / n) * n); o.set(u); return o }
const table = (list) => {
  const o = new Uint8Array(SS), dv = new DataView(o.buffer)
  for (let i = 0; i < 128; i++) dv.setUint32(4 * i, list[i] ?? NONE, true)
  return o
}

// { 'FileHeader': 바이트, 'BodyText/Section0': 바이트 } → 껍데기 바이트. 4096바이트 미만은 작은 섹터(64바이트)에 담는다.
export function cfb(streams) {
  const ents = entries(streams), mf = [], mini = [], kind = (e) => e.type === 2
  let mc = 0
  ents.filter((e) => kind(e) && e.size < 4096 && e.size > 0).forEach((e) => {
    const n = Math.ceil(e.size / 64)
    e.start = mc
    for (let i = 0; i < n; i++) mf[mc + i] = i === n - 1 ? END : mc + i + 1
    mini.push(pad(e.data, 64))
    mc += n
  })
  const dir = dirBytes(ents, SS), D = dir.length / SS, md = mc ? pad(Buffer.concat(mini), SS) : new Uint8Array(0)
  const fat = [0xfffffffd, END], seq = (first, n) => { for (let i = 0; i < n; i++) fat[first + i] = i === n - 1 ? END : first + i + 1 }
  seq(2, D)
  seq(2 + D, md.length / SS)
  ents[0].start = mc ? 2 + D : END
  ents[0].size = mc * 64
  let next = 2 + D + md.length / SS
  const big = ents.filter((e) => kind(e) && e.size >= 4096)
  big.forEach((e) => { e.start = next; seq(next, Math.ceil(e.size / SS)); next += Math.ceil(e.size / SS) })
  const dir2 = dirBytes(ents, SS), h = new Uint8Array(SS), hv = new DataView(h.buffer)
  h.set([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])
  ;[[24, 0x3e, 2], [26, 3, 2], [28, 0xfffe, 2], [30, 9, 2], [32, 6, 2]].forEach(([o, v]) => hv.setUint16(o, v, true))
  ;[[44, 1], [48, 2], [56, 4096], [60, 1], [64, 1], [68, END], [72, 0], [76, 0]].forEach(([o, v]) => hv.setUint32(o, v, true))
  for (let o = 80; o < SS; o += 4) hv.setUint32(o, NONE, true)
  if (next > 128) throw new Error('시험용 껍데기가 너무 큽니다')
  return new Uint8Array(Buffer.concat([h, table(fat), table(mf), dir2, md, ...big.map((e) => pad(e.data, SS))]))
}
