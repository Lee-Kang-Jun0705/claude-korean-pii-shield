// 새 워드(docx) 만들기: 조각은 문단으로, 같은 group 은 표의 한 행으로
'use strict';
{
  const PG = globalThis.PG;
  const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const PKG = 'http://schemas.openxmlformats.org/package/2006/';
  const OFC = 'http://schemas.openxmlformats.org/officeDocument/2006/';
  const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
  const SIDES = ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'];
  const piece = (p) => (p === '\t' ? '<w:tab/>' : /^[\r\n]/.test(p) ? '<w:br/>' : '<w:t xml:space="preserve">' + PG.xml.esc(p) + '</w:t>');
  const para = (text) => '<w:p><w:r>' + text.split(/(\t|\r\n|\n|\r)/).filter((p) => p).map(piece).join('') + '</w:r></w:p>';

  // 조각 → 덩어리: { p: 글자 } 또는 { rows: [[글자]] } (이어진 같은 group = 한 행, 이어진 행 = 한 표)
  function blocks(segs) {
    const out = [];
    let tbl = null, prev;
    segs.forEach((s) => {
      if (s.group == null) { out.push({ p: s.text }); tbl = null; return; }
      if (!tbl) { tbl = { rows: [] }; out.push(tbl); prev = undefined; }
      if (prev !== s.group) { tbl.rows.push([]); prev = s.group; }
      tbl.rows[tbl.rows.length - 1].push(s.text);
    });
    return out;
  }
  function table(rows) {
    const w = Math.floor(9000 / Math.max.apply(null, rows.map((r) => r.length)));
    const borders = SIDES.map((s) => '<w:' + s + ' w:val="single" w:sz="4" w:space="0" w:color="808080"/>').join('');
    const cell = (t) => '<w:tc><w:tcPr><w:tcW w:w="' + w + '" w:type="dxa"/></w:tcPr>' + para(t) + '</w:tc>';
    const tr = (r) => '<w:tr>' + r.map(cell).join('') + '</w:tr>';
    return '<w:tbl><w:tblPr><w:tblW w:w="0" w:type="auto"/><w:tblBorders>' + borders + '</w:tblBorders></w:tblPr>' +
      rows.map(tr).join('') + '</w:tbl>';
  }

  PG.formats.registerExporter('docx', async function (doc, segs) {
    const bl = blocks(segs);
    let body = bl.map((b) => (b.rows ? table(b.rows) : para(b.p))).join('');
    if (!bl.length || bl[bl.length - 1].rows) body += '<w:p/>';
    const sect = '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr>';
    const mainType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml';
    const types = XML + '<Types xmlns="' + PKG + 'content-types"><Default Extension="xml" ContentType="application/xml"/>' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Override PartName="/word/document.xml" ContentType="' + mainType + '"/></Types>';
    const rels = XML + '<Relationships xmlns="' + PKG + 'relationships">' +
      '<Relationship Id="rId1" Type="' + OFC + 'relationships/officeDocument" Target="word/document.xml"/></Relationships>';
    const main = XML + '<w:document ' + W + '><w:body>' + body + sect + '</w:body></w:document>';
    const e = (name, text) => ({ name: name, data: PG.util.encode(text) });
    const bytes = await PG.zip.write([e('[Content_Types].xml', types), e('_rels/.rels', rels), e('word/document.xml', main)]);
    return { bytes: bytes, ext: 'docx', mime: PG.MIME.docx, warnings: [] };
  });
}
