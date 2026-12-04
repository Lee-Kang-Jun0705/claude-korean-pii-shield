// 새 엑셀(xlsx) 만들기: 같은 group 은 한 행, 나머지는 한 줄에 한 칸(A열)
'use strict';
{
  const PG = globalThis.PG;
  const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const PKG = 'http://schemas.openxmlformats.org/package/2006/';
  const OFC = 'http://schemas.openxmlformats.org/officeDocument/2006/';
  const MAIN = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const CT = 'application/vnd.openxmlformats-officedocument.spreadsheetml.';

  // 이어진 같은 group 은 한 행으로 묶는다
  function rowsOf(segs) {
    const rows = [];
    let prev;
    segs.forEach((s, i) => {
      if (i && s.group != null && s.group === prev) rows[rows.length - 1].push(s.text);
      else rows.push([s.text]);
      prev = s.group;
    });
    return rows;
  }
  const cell = (t, r, c) => '<c r="' + PG.util.colName(c) + (r + 1) + '" t="inlineStr"><is><t xml:space="preserve">' + PG.xml.esc(t) + '</t></is></c>';
  const row = (cells, r) => '<row r="' + (r + 1) + '">' + cells.map((t, c) => cell(t, r, c)).join('') + '</row>';

  PG.formats.registerExporter('xlsx', async function (doc, segs) {
    const rel = (id, type, target) => '<Relationship Id="' + id + '" Type="' + OFC + 'relationships/' + type + '" Target="' + target + '"/>';
    const e = (name, text) => ({ name: name, data: PG.util.encode(XML + text) });
    const rels = (...items) => '<Relationships xmlns="' + PKG + 'relationships">' + items.join('') + '</Relationships>';
    const sheet = '<worksheet xmlns="' + MAIN + '"><sheetData>' + rowsOf(segs).map(row).join('') + '</sheetData></worksheet>';
    const book = '<workbook xmlns="' + MAIN + '" xmlns:r="' + OFC + 'relationships"><sheets><sheet name="시트1" sheetId="1" r:id="rId1"/></sheets></workbook>';
    const types = '<Types xmlns="' + PKG + 'content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="' + CT + 'sheet.main+xml"/>' +
      '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="' + CT + 'worksheet+xml"/></Types>';
    const bytes = await PG.zip.write([
      e('[Content_Types].xml', types), e('_rels/.rels', rels(rel('rId1', 'officeDocument', 'xl/workbook.xml'))),
      e('xl/workbook.xml', book), e('xl/_rels/workbook.xml.rels', rels(rel('rId1', 'worksheet', 'worksheets/sheet1.xml'))),
      e('xl/worksheets/sheet1.xml', sheet),
    ]);
    return { bytes: bytes, ext: 'xlsx', mime: PG.MIME.xlsx, warnings: [] };
  });
}
