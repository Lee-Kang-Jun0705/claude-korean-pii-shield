// 시험용: 이진 한글 파일의 FileHeader 와 레코드(문단 머리·문단 글자)를 만든다. 지어낸 글자만 쓴다.
export const units = (s) => {
  const u = new Uint8Array(s.length * 2)
  for (let i = 0; i < s.length; i++) { u[2 * i] = s.charCodeAt(i) & 255; u[2 * i + 1] = s.charCodeAt(i) >> 8 }
  return u
}
// 16바이트(8글자 폭)를 차지하는 확장·인라인 제어 문자. 끝 글자는 같은 코드를 한 번 더 둔다.
export const wide = (code) => {
  const u = new Uint8Array(16)
  u[0] = code
  u[14] = code
  return u
}
// 레코드 하나: 머리 4바이트(종류 10비트, 깊이 10비트, 크기 12비트). 크기가 4095 이상이면 머리 뒤에 4바이트 크기가 더 붙는다.
export function rec(tag, level, data) {
  const big = data.length >= 0xfff, h = new Uint8Array(big ? 8 : 4), dv = new DataView(h.buffer)
  dv.setUint32(0, (tag | (level << 10) | ((big ? 0xfff : data.length) << 20)) >>> 0, true)
  if (big) dv.setUint32(4, data.length, true)
  return Buffer.concat([h, data])
}
// 문단 하나 = 문단 머리(66) + 문단 글자(67). parts 는 units()/wide() 조각들, 끝에 문단 끝(13)을 붙인다.
export const para = (...parts) => Buffer.concat([rec(66, 0, new Uint8Array(22)), rec(67, 1, Buffer.concat([...parts, units('\r')]))])
// FileHeader 스트림: 서명 + 버전 + 속성(0x1 압축, 0x2 암호, 0x4 배포용, 0x10 DRM)
export function fileHeader(props) {
  const h = new Uint8Array(256), dv = new DataView(h.buffer)
  h.set(Buffer.from('HWP Document File'))
  dv.setUint32(32, 0x05010000, true)
  dv.setUint32(36, props, true)
  return h
}
