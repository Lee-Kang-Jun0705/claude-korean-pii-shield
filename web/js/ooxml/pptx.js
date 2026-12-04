// PPT(pptx) 열기: 슬라이드와 발표자 노트의 문단(a:p)마다 한 조각, 표는 같은 행·머리글로 묶는다
'use strict';
{
  const PG = globalThis.PG;
  const ox = PG.ooxml;
  const SKIP = [
    [/^ppt\/comments\/./, '메모 N개는 검사하지 못했습니다.'],
    [/^ppt\/charts\/chart\d+\.xml$/, '차트 N개 속 글자는 검사하지 못했습니다.'],
    [/^ppt\/diagrams\/data\d+\.xml$/, '도형 그림(SmartArt) N개 속 글자는 검사하지 못했습니다.'],
  ];

  // presentation.xml 의 슬라이드 순서대로 → [{ path, notes }]
  function slideList(entries) {
    const rid = {}, pres = ox.get(entries, 'ppt/presentation.xml') || '';
    ox.rels(entries, 'ppt/presentation.xml', /\/slide$/).forEach((r) => { rid[r.id] = r.path; });
    return (pres.match(/<p:sldId\b[^>]*>/g) || []).map((t) => rid[ox.attr(t, 'r:id')])
      .filter((p) => p && ox.get(entries, p) != null)
      .map((path) => ({ path: path, notes: (ox.rels(entries, path, /\/notesSlide$/)[0] || {}).path }));
  }
  const noise = (s) => !/^\s*(\d+|‹#›)\s*$/.test(s.text); // 노트 쪽의 쪽 번호 칸

  async function open(name, bytes) {
    const entries = await PG.zip.read(bytes), slides = slideList(entries), segments = [];
    if (!slides.length) throw PG.fail('PPT 문서에서 슬라이드를 찾을 수 없습니다.');
    slides.forEach((sl, i) => {
      const n = i + 1;
      segments.push.apply(segments, ox.segments(ox.get(entries, sl.path), 'a', 'P' + n, '슬라이드 ' + n, false));
      if (!sl.notes || ox.get(entries, sl.notes) == null) return;
      segments.push.apply(segments, ox.segments(ox.get(entries, sl.notes), 'a', 'N' + n, '슬라이드 ' + n + ' 발표자 노트', false).filter(noise));
    });
    return {
      format: 'pptx', name: name, ext: PG.util.extOf(name) || 'pptx', segments: segments,
      warnings: ox.notes(entries, SKIP), canSaveSame: true, internal: { entries: entries, slides: slides },
    };
  }

  PG.formats.register({ id: 'pptx', open: open, saveSame: ox.pptxSave });
}
