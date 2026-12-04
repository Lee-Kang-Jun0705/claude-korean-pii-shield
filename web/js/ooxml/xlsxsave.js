// 엑셀: 바뀐 칸만 고쳐 원래 형식(xlsx)으로 저장. 안 쓰는 공유 문자열은 비우고, 메모 작성자·문서 정보는 지운다.
'use strict';
{
  const PG = globalThis.PG;
  const ox = PG.ooxml;

  function authors(es, warns) {
    let n = 0;
    ox.names(es, /^xl\/comments(\/[^\/]+|[^\/]*)\.xml$/).forEach((nm) => {
      const r = ox.blankTags(ox.get(es, nm), ['author']);
      n += r[1];
      es = ox.set(es, nm, r[0]);
    });
    const p = ox.blankIn(es, /^xl\/persons\/.+\.xml$/, 'displayName|userId');
    if (n + p[1]) warns.push('메모 작성자 이름 ' + (n + p[1]) + '곳을 지웠습니다.');
    return p[0];
  }

  ox.xlsxSave = async function (doc, changed) {
    const m = PG.formats.changedMap(changed), warns = [], used = new Set(), I = doc.internal;
    let es = I.entries, refs = 0;
    I.sheets.forEach((sh, i) => {
      es = ox.set(es, sh.path, ox.patchCells(ox.get(es, sh.path), I.sst, i, m));
      if (sh.comments) es = ox.set(es, sh.comments, ox.patchComments(ox.get(es, sh.comments), i, m));
    });
    const paths = I.sheets.map((sh) => sh.path).concat(ox.names(es, /^xl\/worksheets\/[^\/]+\.xml$/));
    paths.filter((p, k) => paths.indexOf(p) === k).forEach((p) => {
      ox.cells(ox.get(es, p), []).forEach((c) => { if (c.t === 's') { used.add(c.sidx); refs++; } });
    });
    const sx = ox.get(es, 'xl/sharedStrings.xml');
    if (sx != null) es = ox.set(es, 'xl/sharedStrings.xml', ox.sstClean(sx, used, refs));
    es = ox.scrubAll(authors(es, warns), warns);
    return { bytes: await PG.zip.write(es), ext: doc.ext, mime: PG.MIME[doc.ext] || PG.MIME.xlsx, warnings: warns };
  };
}
