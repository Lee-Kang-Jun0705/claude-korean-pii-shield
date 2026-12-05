// 규칙 표(PG.core.rules)와 머리글 칸 규칙을 돌려, 이름을 뺀 후보 목록을 만든다
'use strict';
{
  const PG = globalThis.PG, C = PG.core, U = C.u;
  C.rules = C.rules || [];

  // 규칙 = { kind, re, edge?, test?(m, ctx) → false | { sure, start?, end?, kind? } }. 후보 = { start, end, kind, sure }
  C.hitsOf = function (seg, ctx) {
    const t = seg.text, out = [];
    C.rules.forEach((r) => {
      if (r.only && r.only.indexOf(C.region) < 0) return;
      for (const m of t.matchAll(r.re)) {
        let s = m.index, e = s + m[0].length;
        const x = r.test ? r.test(m, U.ctxAt(seg, s, e)) : { sure: true };
        if (!x) continue;
        if (x.start != null) { s = x.start; e = x.end; }
        while (e > s && /[\s,]/.test(t[e - 1])) e--;
        if (e > s && (!r.edge || U.edge(t, s, e, r.edge))) out.push({ start: s, end: e, kind: x.kind || r.kind, sure: x.sure, hint: x.hint });
      }
    });
    return out.concat(C.cellHits(seg, ctx));
  };
}
