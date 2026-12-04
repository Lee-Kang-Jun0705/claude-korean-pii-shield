// 엑셀 시트(sheetN.xml)의 칸(<c>)을 읽어 조각으로 만든다
'use strict';
{
  const PG = globalThis.PG;
  const ox = PG.ooxml;
  ox.colIndex = (ref) => /^[A-Z]+/.exec(ref)[0].split('').reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1;

  // → [{ ref, t, at(속성 글), s, e(칸 위치), row, col, sidx(공유 문자열 번호), str(글자 칸의 글자), num(7자리 이상 숫자) }]
  ox.cells = function (xml, sst) {
    const out = [], re = /<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;
    let m;
    while ((m = re.exec(xml))) {
      const ref = ox.attr(m[1], 'r'), t = ox.attr(m[1], 't'), body = m[2] || '';
      if (!ref) continue;
      const v = /<v>([\s\S]*?)<\/v>/.exec(body);
      const c = { ref: ref, t: t, at: m[1], s: m.index, e: m.index + m[0].length, row: +/\d+/.exec(ref)[0], col: ox.colIndex(ref), sidx: -1, str: '', num: '' };
      if (t === 's' && v) { c.sidx = +v[1]; c.str = sst[c.sidx] ? sst[c.sidx].text : ''; }
      else if (t === 'inlineStr') c.str = ox.tText(body);
      else if (t === 'str' && v) c.str = PG.xml.unesc(v[1]);
      else if ((!t || t === 'n') && v && /^\d{7,}$/.test(v[1].trim())) c.num = v[1].trim();
      out.push(c);
    }
    return out;
  };

  // → { segs, head: { row: 첫 행 번호, cols: { 열번호: 머리글 글자 } } }
  ox.sheetSegs = function (xml, sst, i, where) {
    const cells = ox.cells(xml, sst), segs = [], first = cells.find((c) => c.str.trim());
    const head = { row: first ? first.row : 0, cols: {} };
    cells.forEach((c) => { if (first && c.row === head.row && c.str.trim()) head.cols[c.col] = c.str.trim(); });
    cells.forEach((c) => {
      const text = c.str || c.num;
      if (!text || !text.trim()) return;
      const seg = { id: 'S' + i + '!' + c.ref, text: text, where: where + '!' + c.ref, group: 'S' + i + 'r' + c.row };
      if (c.row !== head.row && head.cols[c.col]) seg.label = head.cols[c.col];
      segs.push(seg);
    });
    return { segs: segs, head: head };
  };
}
