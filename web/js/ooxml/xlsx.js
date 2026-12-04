// 엑셀(xlsx) 열기: 글자 칸(공유·인라인·수식 글자 결과)과 7자리 이상 숫자 칸, 메모를 조각으로
'use strict';
{
  const PG = globalThis.PG;
  const ox = PG.ooxml;
  const SKIP = [
    [/^xl\/threadedComments\/./, '대화형 메모 N개는 검사하지 못했습니다.'],
    [/^xl\/charts\/chart\d+\.xml$/, '차트 N개 속 글자는 검사하지 못했습니다.'],
    [/^xl\/drawings\/drawing\d+\.xml$/, '도형·글상자 N곳 속 글자는 검사하지 못했습니다.', (t) => /<a:t>[^<]+<\/a:t>/.test(t)],
  ];

  async function open(name, bytes) {
    const entries = await PG.zip.read(bytes);
    const sheets = ox.sheetList(entries), sst = ox.sst(ox.get(entries, 'xl/sharedStrings.xml')), segments = [];
    if (!sheets.length) throw PG.fail('엑셀 문서에서 시트를 찾을 수 없습니다.');
    sheets.forEach((sh, i) => {
      const where = (sh.hidden ? '숨은 시트 ' : '') + sh.name;
      const r = ox.sheetSegs(ox.get(entries, sh.path), sst, i, where);
      segments.push.apply(segments, r.segs);
      const cx = sh.comments && ox.get(entries, sh.comments);
      if (cx) segments.push.apply(segments, ox.commentSegs(cx, i, where, r.head));
    });
    return {
      format: 'xlsx', name: name, ext: PG.util.extOf(name) || 'xlsx', segments: segments,
      warnings: ox.notes(entries, SKIP), canSaveSame: true, internal: { entries: entries, sheets: sheets, sst: sst },
    };
  }

  PG.formats.register({ id: 'xlsx', open: open, saveSame: ox.xlsxSave });
}
