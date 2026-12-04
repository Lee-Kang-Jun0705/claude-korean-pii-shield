// HWPX 조각 이름 붙이기: 조각의 위치(where)·표의 같은 행(group)·첫 행 글자(label)를 정한다.
'use strict';
{
  const PG = globalThis.PG;
  const hwp = (PG.hwp = PG.hwp || {});
  const NAME = { header: '머리말', footer: '꼬리말', footnote: '각주', endnote: '미주', memo: '메모', memofield: '메모', box: '글상자', master: '바탕쪽' };

  // 미리 알아 둘 것: 표 첫 행의 글자(같은 열 칸의 label), 표 번호 시작값, 메모 번호
  function prep(parts) {
    const st = { body: 0, heads: {}, base: [], memos: {}, nmemo: 0 };
    let tbls = 0;
    parts.forEach((pt, pi) => {
      st.base[pi] = tbls;
      tbls += pt.tbls;
      pt.paras.forEach((p) => {
        if (p.area === 'table' && p.row === 0 && p.text.trim()) {
          const k = pi + ':' + p.tbl + ':' + p.col;
          st.heads[k] = (st.heads[k] ? st.heads[k] + ' ' : '') + p.text.trim();
        }
        if (p.area === 'memo' && p.memo.id && !st.memos[p.memo.id]) st.memos[p.memo.id] = ++st.nmemo;
      });
    });
    return st;
  }
  function where(p, pi, st) {
    if (p.area === 'body') return '본문 ' + (++st.body) + '번째 문단';
    if (p.area === 'table') return '표 ' + (st.base[pi] + p.tbl) + '의 ' + (p.row + 1) + '행 ' + (p.col + 1) + '열';
    const no = st.nmemo > 1 && p.memo && st.memos[p.memo.id];
    return NAME[p.area] + (no ? ' ' + no : '');
  }
  function make(p, pi, st) {
    const seg = { id: 'p' + pi + '_' + p.ord, text: p.text, where: where(p, pi, st) };
    if (p.area === 'table') {
      seg.group = 'p' + pi + 't' + p.tbl + 'r' + p.row;
      const head = p.row > 0 && st.heads[pi + ':' + p.tbl + ':' + p.col];
      if (head) seg.label = head;
    }
    return seg;
  }


  hwp.segPrep = prep;
  hwp.segMake = make;
}
