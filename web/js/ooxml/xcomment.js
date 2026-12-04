// 엑셀 메모(commentsN.xml)를 조각으로 읽기
'use strict';
{
  const PG = globalThis.PG;
  const ox = PG.ooxml;

  // → [{ ref, s, e(<text> 자리), text }]
  ox.comments = function (xml) {
    const out = [], re = /<comment\b([^>]*)>([\s\S]*?)<\/comment>/g;
    let m;
    while ((m = re.exec(xml))) {
      const t = /<text>([\s\S]*?)<\/text>/.exec(m[2]);
      if (!t) continue;
      const s = m.index + m[0].indexOf('>') + 1 + t.index;
      out.push({ ref: ox.attr(m[1], 'ref'), s: s, e: s + t[0].length, text: ox.tText(t[1]) });
    }
    return out;
  };

  // i = 시트 순번, where = 시트 이름(숨은 시트면 앞에 「숨은 시트」), head = ox.sheetSegs 가 준 머리글
  ox.commentSegs = function (xml, i, where, head) {
    return ox.comments(xml).filter((c) => c.ref && c.text.trim()).map((c) => {
      const row = +/\d+/.exec(c.ref)[0], col = ox.colIndex(c.ref);
      const seg = { id: 'C' + i + '!' + c.ref, text: c.text, where: where + '!' + c.ref + ' 메모', group: 'S' + i + 'r' + row };
      if (row !== head.row && head.cols[col]) seg.label = head.cols[col];
      return seg;
    });
  };
}
