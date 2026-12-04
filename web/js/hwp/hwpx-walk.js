// HWPX 훑기 (3): 본문 XML 한 쪽을 처음부터 끝까지 따라가며 문단 목록(글자 조각·자리 포함)을 만든다.
'use strict';
{
  const PG = globalThis.PG;
  const hwp = (PG.hwp = PG.hwp || {});

  function setAddr(st, tok) {
    const c = hwp.lastOf(st, 'cell'), col = hwp.attr(tok.attrs, 'colAddr'), row = hwp.attr(tok.attrs, 'rowAddr');
    if (c && col !== '' && row !== '') { c.cell.c = +col; c.cell.r = +row; }
  }
  // 메모 필드 안의 <hp:stringParam name="ID">…</hp:stringParam>: 메모 묶음의 같은 메모를 찾는 번호
  function memoId(st, tok) {
    const f = hwp.lastOf(st, 'isMemo');
    if (!f || f.area !== 'memofield' || tok.type !== 'open' || hwp.attr(tok.attrs, 'name') !== 'ID') return;
    f.memoId = st.xml.slice(tok.to, st.xml.indexOf('<', tok.to)).trim();
  }
  function finish(f, st) {
    if (f.para) st.pstack.pop();
    if (f.cell) f.cell.paras.forEach((p) => { p.tbl = f.cell.tbl; p.row = f.cell.r; p.col = f.cell.c; });
  }
  function close(st, tok) {
    let i = st.stack.length - 1;
    while (i >= 0 && st.stack[i].name !== tok.name) i--;
    if (i >= 0) st.stack.splice(i).forEach((f) => finish(f, st));
  }
  function tag(st, tok) {
    if (tok.type === 'other') return;
    if (tok.type === 'close') { close(st, tok); return; }
    if (tok.name === 'hp:cellAddr') setAddr(st, tok);
    if (tok.name === 'hp:pic') st.pics++;
    if (tok.name === 'hp:stringParam') memoId(st, tok);
    if (tok.name === 'hp:t') st.inT = tok.type === 'open';
    if (tok.type === 'self' || tok.name === 'hp:t') return;
    const f = hwp.frame(st, tok);
    st.stack.push(f);
    if (f.para) { st.paras.push(f.para); st.pstack.push(f.para); }
  }

  // 한 파일의 XML 글자 → { paras: [{ ord, area, atoms, text, tbl, row, col, memo }], pics, tbls }
  hwp.walk = function (xml, base) {
    const st = { xml: xml, base: base, stack: [], pstack: [], paras: [], tbls: 0, pics: 0, inT: false, pend: null, last: 0 };
    hwp.tokens(xml).forEach((tok) => {
      if (st.inT) hwp.textToken(st, tok); else tag(st, tok);
      st.last = tok.to;
    });
    st.paras.forEach((p) => { p.text = p.atoms.map((a) => a.text).join(''); });
    return { paras: st.paras, pics: st.pics, tbls: st.tbls };
  };
}
