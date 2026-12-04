// 워드(docx) 열기: 본문·표·머리글·바닥글·각주·미주·메모의 문단마다 한 조각
'use strict';
{
  const PG = globalThis.PG;
  const ox = PG.ooxml;
  const SKIP = [[/^word\/(charts|diagrams)\/.+\.xml$/, '차트·도형 그림(SmartArt) N개 속 글자는 검사하지 못했습니다.']];

  async function open(name, bytes) {
    const entries = await PG.zip.read(bytes);
    const parts = ox.docxParts(entries), segments = [];
    if (!parts.length) throw PG.fail('워드 문서의 본문을 찾을 수 없습니다.');
    parts.forEach((p) => {
      const xml = ox.dropTracked(ox.get(entries, p.name)).xml;
      segments.push.apply(segments, ox.segments(xml, 'w', p.key, p.label, true));
    });
    return {
      format: 'docx', name: name, ext: PG.util.extOf(name) || 'docx', segments: segments,
      warnings: ox.notes(entries, SKIP), canSaveSame: true, internal: { entries: entries, parts: parts },
    };
  }

  PG.formats.register({ id: 'docx', open: open, saveSame: ox.docxSave });
}
