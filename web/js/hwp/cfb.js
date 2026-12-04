// 옛 한글(HWP) 읽기 (1): 껍데기(CFB)의 머리와 섹터 사슬 따라가기. 이어서 cfb-fat.js, cfb-dir.js.
'use strict';
{
  const PG = globalThis.PG;
  const hwp = (PG.hwp = PG.hwp || {});
  const SIG = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1];
  const SPECIAL = 0xfffffffa; // 이 번호 이상은 빈 칸·끝 표시
  hwp.SPECIAL = SPECIAL;
  hwp.u16 = (b, o) => b[o] | (b[o + 1] << 8);
  hwp.u32 = (b, o) => (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0;
  hwp.bad = () => PG.fail('옛 한글(hwp) 파일의 구조를 읽을 수 없습니다. 파일이 깨졌을 수 있으니 한글 프로그램에서 다시 저장해 주세요.');

  // 머리(앞 512바이트)에서 섹터 크기와 각 표의 시작 자리를 읽는다
  hwp.cfbHead = function (b) {
    if (b.length < 512 || !PG.util.has(b, SIG)) throw hwp.bad();
    const sh = hwp.u16(b, 30), ms = hwp.u16(b, 32), u32 = (o) => hwp.u32(b, o);
    if (sh < 7 || sh > 16 || ms > 12) throw hwp.bad();
    return { b: b, ss: 1 << sh, mss: 1 << ms, cut: u32(56), dir: u32(48), mfat: u32(60), difat: u32(68), ndifat: u32(72) };
  };
  // n 번째 섹터의 내용 (첫 섹터는 머리 다음 자리)
  hwp.sector = function (h, n) {
    const at = (n + 1) * h.ss;
    if (n >= SPECIAL || at >= h.b.length) throw hwp.bad();
    return h.b.subarray(at, at + h.ss);
  };
  // 섹터 번호 start 에서 시작해 표(table)를 따라가며 섹터 번호 목록을 만든다 (고리가 있으면 실패)
  hwp.chain = function (table, start) {
    const out = [];
    for (let n = start; n < SPECIAL; n = table[n]) {
      if (n >= table.length || out.length > table.length) throw hwp.bad();
      out.push(n);
    }
    return out;
  };
}
