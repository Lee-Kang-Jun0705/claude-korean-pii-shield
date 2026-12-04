// 옛 한글(HWP) 읽기 (5): 구역 스트림의 레코드를 돌며 문단 글자(PARA_TEXT)를 문단마다 한 조각으로 읽는다.
'use strict';
{
  const PG = globalThis.PG;
  const hwp = (PG.hwp = PG.hwp || {});
  const PARA_TEXT = 67; // HWPTAG_BEGIN(16) + 51
  const KEEP = { 10: '\n', 24: '\u00ad', 30: '\u00a0', 31: '\u3000' }; // 한 칸짜리 제어 문자 중 글자로 남길 것
  // 16바이트(8글자 폭)를 차지하는 제어 문자: 탭(9)을 포함한 인라인·확장
  const wide = (c) => (c >= 1 && c <= 9) || c === 11 || c === 12 || (c >= 14 && c <= 23);

  // 레코드 머리 4바이트 = 종류 10비트 | 깊이 10비트 | 크기 12비트 (크기가 0xfff 면 뒤 4바이트가 크기)
  hwp.records = function (d) {
    const out = [];
    for (let o = 0; o + 4 <= d.length;) {
      const h = hwp.u32(d, o);
      let size = h >>> 20;
      o += 4;
      if (size === 0xfff) {
        if (o + 4 > d.length) throw hwp.bad();
        size = hwp.u32(d, o);
        o += 4;
      }
      if (o + size > d.length) throw hwp.bad();
      out.push({ tag: h & 0x3ff, level: (h >>> 10) & 0x3ff, data: d.subarray(o, o + size) });
      o += size;
    }
    return out;
  };
  // 문단 글자 레코드(UTF-16LE) → 글자. 제어 문자는 건너뛰고 탭·줄바꿈·공백류만 남긴다
  hwp.paraText = function (d) {
    let s = '';
    for (let o = 0; o + 2 <= d.length; o += 2) {
      const c = hwp.u16(d, o);
      if (c === 9) s += '\t';
      if (wide(c)) o += 14;
      else if (c >= 32) s += String.fromCharCode(c);
      else if (KEEP[c]) s += KEEP[c];
    }
    return s;
  };
  // 구역 하나의 바이트 → 글자가 있는 문단들의 글자 목록
  hwp.paras = (d) => hwp.records(d).filter((r) => r.tag === PARA_TEXT).map((r) => hwp.paraText(r.data)).filter(Boolean);
}
