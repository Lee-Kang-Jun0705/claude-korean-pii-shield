// 옛 한글(HWP) 읽기 (4): 껍데기를 열어 이름으로 스트림을 꺼낸다.
'use strict';
{
  const PG = globalThis.PG;
  const hwp = (PG.hwp = PG.hwp || {});

  // 껍데기를 열어 { names: 스트림 경로들, read(경로) → 바이트 또는 null } 를 돌려준다
  hwp.cfb = function (b) {
    const c = hwp.cfbOpen(b), list = hwp.dirTree(c.read(c.h.dir));
    const root = list[0], streams = list.filter((e) => e.type === 2);
    let mini = null; // 4096바이트 미만 스트림은 뿌리 항목의 작은 섹터 묶음 안에 있다
    const small = (e) => {
      mini = mini || { data: c.read(root.start, root.size), fat: c.table(c.h.mfat) };
      const part = (n) => mini.data.subarray(n * c.h.mss, (n + 1) * c.h.mss);
      return PG.util.concat(hwp.chain(mini.fat, e.start).map(part)).subarray(0, e.size);
    };
    const read = (path) => {
      const e = streams.find((x) => x.path === path);
      if (!e) return null;
      return e.size < c.h.cut ? small(e) : c.read(e.start, e.size);
    };
    return { names: streams.map((e) => e.path), read: read };
  };
}
