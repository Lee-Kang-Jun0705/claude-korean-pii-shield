// 엑셀: 바뀐 칸·메모를 XML 에 되돌려 넣는다 (뒤에서부터 바꿔 앞쪽 자리가 밀리지 않게)
'use strict';
{
  const PG = globalThis.PG;
  const ox = PG.ooxml;
  const T = (text) => '<t xml:space="preserve">' + PG.xml.esc(text) + '</t>';

  // 바뀐 칸은 인라인 문자열 칸이 된다 (수식·공유 문자열 연결은 끊긴다)
  const newCell = (c, text) => '<c' + c.at.replace(/\st="[^"]*"/, '') + ' t="inlineStr"><is>' + T(text) + '</is></c>';

  ox.patchCells = function (xml, sst, i, m) {
    const list = ox.cells(xml, sst).filter((c) => m['S' + i + '!' + c.ref]).reverse();
    return list.reduce((x, c) => x.slice(0, c.s) + newCell(c, m['S' + i + '!' + c.ref].text) + x.slice(c.e), xml);
  };
  ox.patchComments = function (xml, i, m) {
    const list = ox.comments(xml).filter((c) => m['C' + i + '!' + c.ref]).reverse();
    return list.reduce((x, c) => x.slice(0, c.s) + '<text>' + T(m['C' + i + '!' + c.ref].text) + '</text>' + x.slice(c.e), xml);
  };
}
