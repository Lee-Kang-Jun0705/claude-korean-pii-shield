// HWPX 훑기 (2): 태그를 열 때 쌓아 두는 칸(frame)과, 문단이 어디(본문·표·머리말·메모…)에 있는지 알아내기
'use strict';
{
  const PG = globalThis.PG;
  const hwp = (PG.hwp = PG.hwp || {});
  const AREA = { 'hp:header': 'header', 'hp:footer': 'footer', 'hp:footNote': 'footnote', 'hp:endNote': 'endnote', 'hp:memo': 'memo' };

  // 쌓인 칸 가운데 안쪽에서부터 key 가 있는 첫 칸
  function lastOf(st, key) {
    for (let i = st.stack.length - 1; i >= 0; i--) if (st.stack[i][key]) return st.stack[i];
    return null;
  }
  // 머리말·꼬리말·각주·메모가 가장 바깥에 있으면 그것, 아니면 표 → 글상자 → 본문(또는 바탕쪽)
  function areaOf(st) {
    for (const f of st.stack) if (f.area) return f.area;
    return lastOf(st, 'cell') ? 'table' : lastOf(st, 'box') ? 'box' : st.base;
  }
  function newPara(st) {
    const cell = lastOf(st, 'cell'), area = areaOf(st), memo = lastOf(st, 'isMemo');
    const p = { ord: st.paras.length, area: area, atoms: [], cell: cell ? cell.cell : null, memo: null };
    if (memo && /^memo/.test(area)) p.memo = { id: memo.memoId, idx: memo.count++ };
    if (p.cell) p.cell.paras.push(p);
    return p;
  }
  function newCell(st) {
    const t = lastOf(st, 'tbl');
    if (t) t.c++;
    return { tbl: t ? t.tbl : 0, r: t ? t.r : 0, c: t ? t.c : 0, paras: [] };
  }
  function memoFrame(n, tok) {
    const field = n === 'hp:fieldBegin';
    return { area: field ? 'memofield' : 'memo', isMemo: true, memoId: field ? '' : hwp.attr(tok.attrs, 'id'), count: 0 };
  }

  // 여는 태그 하나에 맞는 칸을 만든다
  hwp.lastOf = lastOf;
  hwp.frame = function (st, tok) {
    const n = tok.name, f = { name: n };
    if (n === 'hp:p') f.para = newPara(st);
    else if (n === 'hp:tbl') Object.assign(f, { tbl: ++st.tbls, r: -1, c: -1 });
    else if (n === 'hp:tr') { const t = lastOf(st, 'tbl'); if (t) { t.r++; t.c = -1; } }
    else if (n === 'hp:tc') f.cell = newCell(st);
    else if (n === 'hp:drawText') f.box = true;
    else if (AREA[n] && n !== 'hp:memo') f.area = AREA[n];
    else if (n === 'hp:memo' || (n === 'hp:fieldBegin' && hwp.attr(tok.attrs, 'type') === 'MEMO')) Object.assign(f, memoFrame(n, tok));
    return f;
  };
}
