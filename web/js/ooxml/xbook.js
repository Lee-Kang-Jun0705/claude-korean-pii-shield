// 엑셀 통합 문서(workbook.xml)의 시트 목록: 이름·숨김 여부·파일 위치·메모 파일
'use strict';
{
  const PG = globalThis.PG;
  const ox = PG.ooxml;

  ox.sheetList = function (entries) {
    const wb = ox.get(entries, 'xl/workbook.xml') || '', rid = {};
    ox.rels(entries, 'xl/workbook.xml', /\/worksheet$/).forEach((r) => { rid[r.id] = r.path; });
    return (wb.match(/<sheet\b[^>]*>/g) || [])
      .map((t) => ({ name: PG.xml.unesc(ox.attr(t, 'name') || ''), hidden: /hidden/i.test(ox.attr(t, 'state') || ''), path: rid[ox.attr(t, 'r:id')] }))
      .filter((sh) => sh.path && ox.get(entries, sh.path) != null)
      .map((sh) => Object.assign(sh, { comments: (ox.rels(entries, sh.path, /\/comments$/)[0] || {}).path }));
  };
}
