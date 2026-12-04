// 워드·PPT 의 XML 을 문자열 그대로 훑는 첫째 부분: 문단(p)·글자 조각(t)·탭·줄바꿈의 위치를 찾는다.
'use strict';
{
  const PG = globalThis.PG;
  const ox = (PG.ooxml = PG.ooxml || {});
  const last = (a) => a[a.length - 1];
  ox.last = last;
  const virt = (st, ch) => { const p = last(st.open); if (p) p.nodes.push({ virtual: true, text: ch }); };

  const H = (ox.H = {
    p(st, m, close, self) {
      if (close) { const p = st.open.pop(); if (p) { p.end = m.end; st.paras.push(p); } return; }
      const p = { start: m.index, nodes: [], cell: last(st.cells) || null };
      if (self) { p.end = m.end; st.paras.push(p); } else st.open.push(p);
    },
    t(st, m, close, self, xml) {
      if (close || self) return undefined;
      const e = xml.indexOf('</' + st.pfx + ':t>', m.end);
      if (e < 0) return undefined;
      const p = last(st.open);
      const node = { ts: m.index, s: m.end, e: e, te: e + st.pfx.length + 5, open: m[0], text: PG.xml.unesc(xml.slice(m.end, e)) };
      if (p) p.nodes.push(node);
      return node.te;
    },
    // 속성이 없는 <w:tab/> 만 글자 속 탭이다 (속성이 있는 것은 문단 서식의 탭 자리)
    tab(st, m, close) { if (!close && /^<\w+:tab\s*\/>$/.test(m[0])) virt(st, '\t'); },
    br(st, m, close) { if (!close) virt(st, '\n'); },
  });
  H.cr = H.br;
}
