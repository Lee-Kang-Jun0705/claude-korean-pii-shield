// 가림 저장: 쪽마다 그림으로 다시 그려 직접 만든 PDF 로 묶는다. 원래 글자·문서 정보·숨은 층은 하나도 가져오지 않는다.
'use strict';
{
  const PG = globalThis.PG;
  PG.pdf = PG.pdf || {};
  const NOTE = '가린 PDF 는 쪽을 그림으로 다시 만들어 글자를 긁어 복사할 수 없습니다. 대신 가린 글자가 파일 안에 남지 않습니다.';

  // 쪽 번호 → 그 쪽에서 덮을 칸 목록
  function coversByPage(doc, changed) {
    const seg = {};
    doc.segments.forEach((s) => { seg[s.id] = s; });
    const byPage = {};
    changed.forEach((c) => {
      const s = seg[c.segId], info = doc.internal.runs[c.segId];
      if (!s || !info) return;
      const whole = [{ start: 0, end: s.text.length, text: c.text, action: 'mask' }];
      const edits = c.edits && c.edits.length ? c.edits : whole;
      (byPage[info.page] = byPage[info.page] || []).push(...PG.pdf.coverRects(info.runs, s.text, edits));
    });
    return byPage;
  }

  PG.pdf.saveSame = async function (doc, changed) {
    const byPage = coversByPage(doc, changed);
    const pdf = await PG.pdf.load(doc.internal.bytes);
    const pages = [];
    try {
      for (let n = 1; n <= pdf.numPages; n++) {
        const page = await pdf.getPage(n);
        pages.push(await PG.pdf.pageImage(page, byPage[n] || []));
        page.cleanup();
      }
    } finally { await pdf.destroy(); }
    const warnings = [NOTE, '작성자·제목 같은 문서 정보와 숨은 층은 새 파일에 넣지 않았습니다.'];
    return { bytes: PG.pdf.write(pages), ext: 'pdf', mime: PG.MIME.pdf, warnings: warnings };
  };
}
