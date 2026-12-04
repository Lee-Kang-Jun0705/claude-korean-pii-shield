// 메모장(txt·md 등): 한 줄이 한 조각. 줄바꿈 방식과 빈 줄은 그대로 둔다.
'use strict';
{
  const PG = globalThis.PG;

  async function open(name, bytes) {
    const d = PG.util.decodeText(bytes);
    const lines = d.text.split(/\r\n|\n|\r/);
    const segments = [];
    lines.forEach((line, i) => { if (line.trim()) segments.push({ id: 'L' + i, text: line, where: (i + 1) + '번째 줄' }); });
    const warnings = d.encoding === 'utf-8' ? [] : ['글자 방식(' + d.encoding.toUpperCase() + ')을 UTF-8 로 바꿔 저장합니다.'];
    return {
      format: 'txt', name: name, ext: PG.util.extOf(name) || 'txt', segments: segments, warnings: warnings, canSaveSame: true,
      internal: { lines: lines, nl: (/\r\n|\n|\r/.exec(d.text) || ['\n'])[0], bom: d.bom || d.encoding !== 'utf-8' },
    };
  }

  async function saveSame(doc, changed) {
    const m = PG.formats.changedMap(changed);
    const lines = doc.internal.lines.map((line, i) => (m['L' + i] ? m['L' + i].text : line));
    const bytes = PG.util.encodeText(lines.join(doc.internal.nl), doc.internal.bom);
    return { bytes: bytes, ext: doc.ext, mime: PG.MIME[doc.ext] || PG.MIME.txt, warnings: [] };
  }

  // 조각 목록을 줄 목록으로: 같은 group(표의 같은 행)은 탭으로 잇는다. 다른 내보내기도 이 함수를 쓴다.
  PG.util.toLines = function (segments) {
    const lines = [];
    let last = null;
    segments.forEach((s) => {
      if (s.group != null && last && last.group === s.group) last.cells.push(s.text);
      else { last = { group: s.group, cells: [s.text] }; lines.push(last); }
    });
    return lines.map((l) => l.cells.join('\t'));
  };

  PG.formats.register({ id: 'txt', open: open, saveSame: saveSame });
  PG.formats.registerExporter('txt', async function (doc, finalSegments) {
    const bytes = PG.util.encodeText(PG.util.toLines(finalSegments).join('\r\n'), true);
    return { bytes: bytes, ext: 'txt', mime: PG.MIME.txt, warnings: [] };
  });
}
