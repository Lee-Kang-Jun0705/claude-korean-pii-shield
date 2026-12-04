// 찾기 실행과 집계: 지움·바꿈·그대로·확인 필요가 몇 곳인지 센다.
'use strict';
{
  const PG = globalThis.PG;

  // 넣은 문서마다 찾기 규칙을 돌린다.
  PG.app.scan = function () {
    const st = PG.app.state;
    st.items.forEach((it) => { it.scan = PG.core.scan(it.doc.segments, { purpose: st.purpose, table: st.table }); });
  };

  // 모든 문서의 찾은 곳을 한 줄로: [{ it, f }]
  PG.app.allFindings = function () {
    const out = [];
    PG.app.state.items.forEach((it) => it.scan.findings.forEach((f) => out.push({ it: it, f: f })));
    return out;
  };

  PG.app.counts = function () {
    const c = { delete: 0, mask: 0, keep: 0, check: 0 };
    PG.app.allFindings().forEach((x) => {
      if (!x.f.sure) c.check += 1;
      else c[x.f.action] += 1;
    });
    return c;
  };

  // 찾은 곳이 들어 있는 조각을 찾는다.
  PG.app.segOf = function (it, f) {
    if (!it.segMap) { it.segMap = {}; it.doc.segments.forEach((s) => { it.segMap[s.id] = s; }); }
    return it.segMap[f.segId];
  };

  PG.app.ACTIONS = [
    { id: 'delete', label: '지움', cls: 'red' },
    { id: 'mask', label: '바꿈', cls: 'yellow' },
    { id: 'keep', label: '그대로', cls: 'green' },
  ];
}
