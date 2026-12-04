// 옛 한글(HWP) 읽기 (2): 섹터 표(FAT)를 모으고, 큰 스트림을 사슬 따라 읽는다.
'use strict';
{
  const PG = globalThis.PG;
  const hwp = (PG.hwp = PG.hwp || {});

  // 섹터 번호들의 내용을 4바이트 정수 표로
  function table(h, ids) {
    const t = [];
    ids.forEach((id) => {
      const s = hwp.sector(h, id);
      for (let o = 0; o + 4 <= s.length; o += 4) t.push(hwp.u32(s, o));
    });
    return t;
  }
  // FAT 섹터 번호는 머리에 109개, 모자라면 DIFAT 섹터가 이어진다
  function readFat(h) {
    const ids = [], per = h.ss / 4 - 1, add = (s, i) => { const v = hwp.u32(s, 4 * i); if (v < hwp.SPECIAL) ids.push(v); };
    for (let i = 0; i < 109; i++) add(h.b.subarray(76), i);
    for (let k = 0, d = h.difat; k < h.ndifat && d < hwp.SPECIAL; k++) {
      const s = hwp.sector(h, d);
      for (let i = 0; i < per; i++) add(s, i);
      d = hwp.u32(s, 4 * per);
    }
    return table(h, ids);
  }
  // 껍데기를 열어 { h(머리), fat, read(start, size) → 큰 스트림, table(start) → 표 } 를 돌려준다
  hwp.cfbOpen = function (b) {
    const h = hwp.cfbHead(b), fat = readFat(h);
    const read = (start, size) => {
      const all = PG.util.concat(hwp.chain(fat, start).map((n) => hwp.sector(h, n)));
      return size == null ? all : all.subarray(0, size);
    };
    return { h: h, fat: fat, read: read, table: (start) => table(h, hwp.chain(fat, start)) };
  };
}
