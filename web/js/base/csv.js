// CSV·TSV: 한 칸이 한 조각. 첫 줄은 머리글로 보고 아래 칸들의 label 로 붙인다.
'use strict';
{
  const PG = globalThis.PG;

  async function open(name, bytes) {
    const d = PG.util.decodeText(bytes);
    const ext = PG.util.extOf(name) || 'csv';
    const delim = ext === 'tsv' ? '\t' : ',';
    const rows = PG.util.parseCsv(d.text, delim);
    const head = rows[0] || [];
    const segments = [];
    rows.forEach((row, r) => row.forEach((v, c) => {
      if (!v.trim()) return;
      const seg = { id: 'R' + r + 'C' + c, text: v, where: (r + 1) + '행 ' + PG.util.colName(c) + '열', group: 'r' + r };
      if (r > 0 && head[c] && head[c].trim()) seg.label = head[c].trim();
      segments.push(seg);
    }));
    return { format: 'csv', name: name, ext: ext, segments: segments, warnings: [], canSaveSame: true, internal: { rows: rows, delim: delim } };
  }

  async function saveSame(doc, changed) {
    const m = PG.formats.changedMap(changed);
    const delim = doc.internal.delim;
    const text = doc.internal.rows.map((row, r) => row.map((v, c) => {
      const ch = m['R' + r + 'C' + c];
      return PG.util.csvCell(ch ? ch.text : v, delim);
    }).join(delim)).join('\r\n');
    return { bytes: PG.util.encodeText(text, true), ext: doc.ext, mime: PG.MIME[doc.ext] || PG.MIME.csv, warnings: [] };
  }

  PG.formats.register({ id: 'csv', open: open, saveSame: saveSame });
}
