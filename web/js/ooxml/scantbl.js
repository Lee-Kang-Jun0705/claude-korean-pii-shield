// 워드·PPT 의 XML 훑기 둘째 부분: 표(tbl/tr/tc)와 훑는 본체 PG.ooxml.scan(xml, pfx) → { paras, tables }
'use strict';
{
  const PG = globalThis.PG;
  const ox = PG.ooxml;
  const H = ox.H;
  const last = ox.last;

  H.tbl = function (st, m, close) {
    if (close) { st.tbls.pop(); return; }
    const t = { id: st.tables.length, rows: [], col: 0 };
    st.tables.push(t); st.tbls.push(t);
  };
  H.tr = function (st, m, close) { const t = last(st.tbls); if (!close && t) { t.rows.push([]); t.col = 0; } };
  H.tc = function (st, m, close, self) {
    const t = last(st.tbls);
    if (!t || self) return;
    if (close) { const c = st.cells.pop(); if (c) t.col += c.span; return; }
    const c = { tbl: t.id, row: t.rows.length - 1, col: t.col, span: 1, paras: [] };
    if (c.row >= 0) t.rows[c.row].push(c);
    st.cells.push(c);
  };
  H.gridSpan = function (st, m) { const c = last(st.cells); const v = /val="(\d+)"/.exec(m[0]); if (c && v) c.span = +v[1]; };

  // pfx = 'w'(워드) 또는 'a'(PPT). 문단은 글 순서대로 돌려준다 (글상자 속 문단은 따로 센다).
  ox.scan = function (xml, pfx) {
    const re = new RegExp('<(/?)' + pfx + ':(tbl|tr|tc|p|t|tab|br|cr|gridSpan)(?=[\\s>/])[^>]*?(/?)>', 'g');
    const st = { pfx: pfx, paras: [], tables: [], open: [], cells: [], tbls: [] };
    let m;
    while ((m = re.exec(xml))) {
      m.end = re.lastIndex;
      const next = H[m[2]](st, m, m[1] === '/', m[3] === '/', xml);
      if (next) re.lastIndex = next;
    }
    st.paras.sort((a, b) => a.start - b.start);
    return st;
  };
}
