// 시험용: 이진 한글 파일 한 벌(FileHeader + 구역들)을 만든다. pack(속성, { 구역번호: 레코드 바이트 })
import zlib from 'node:zlib'
import { cfb } from './hwp-cfbmake.mjs'
import { units, wide, para, fileHeader } from './hwp-recmake.mjs'
export { units, wide, para }
export const WARN = '옛 한글(HWP) 파일은 같은 형식으로 저장할 수 없어 HWPX 등 다른 형식으로 저장합니다'
export const ch = (...c) => String.fromCharCode(...c)
export const pack = (props, secs) => cfb({
  FileHeader: fileHeader(props),
  ...Object.fromEntries(Object.entries(secs).map(([k, v]) => ['BodyText/Section' + k, props & 1 ? zlib.deflateRawSync(v) : v])),
})
// 확장 제어 문자·탭·줄바꿈이 섞인 문단 넷(마지막은 글자가 없다)
export const small = Buffer.concat([
  para(wide(2), units('안녕 김시험')), para(units('본문'), wide(11), units('끝')),
  para(units('가'), wide(9), units('나' + ch(10) + '다' + ch(24, 30) + '라')), para(),
])
