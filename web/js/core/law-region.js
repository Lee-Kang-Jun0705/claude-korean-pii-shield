// 나라 바꾸기: 한국 표(baseKinds)에 고른 나라 표가 바꾼 칸만 덮어써 PG.core.kinds 를 그 자리에서 고친다.
'use strict';
{
  const C = globalThis.PG.core;
  C.kinds = {};
  // 모르는 나라면 한국. 바꾼 나라 id 를 돌려준다.
  C.setRegion = function (id) {
    const r = C.lawTables[id] ? id : 'kr', o = C.lawTables[r], base = C.baseKinds;
    C.region = r;
    Object.keys(base).forEach((k) => {
      const x = o[k] || [];
      C.kinds[k] = Object.assign({}, base[k], { level: x[0] || base[k].level, law: x[1] != null ? x[1] : base[k].law, why: x[2] || base[k].why });
    });
    return r;
  };
  C.setRegion('kr');
}
