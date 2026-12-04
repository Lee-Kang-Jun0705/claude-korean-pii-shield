// PDF 열기: 쪽마다 글자를 줄 단위 조각으로 만든다. 조각마다 글자 위치(runs)를 internal 에 둔다.
'use strict';
{
  const PG = globalThis.PG;
  PG.pdf = PG.pdf || {};

  // 쪽 안의 그림 개수 (그림 속 글자는 검사하지 못하므로 알린다)
  async function countImages(page) {
    const OPS = globalThis.pdfjsLib.OPS;
    const ids = ['paintImageXObject', 'paintInlineImageXObject', 'paintImageMaskXObject', 'paintJpegXObject'].map((k) => OPS[k]).filter((v) => v != null);
    const list = await page.getOperatorList();
    return list.fnArray.filter((op) => ids.indexOf(op) >= 0).length;
  }

  function toItems(tc) {
    return tc.items.filter((it) => typeof it.str === 'string').map((it) => ({
      str: it.str, x: it.transform[4], y: it.transform[5], w: it.width, h: it.height || Math.hypot(it.transform[2], it.transform[3]) || 10,
    }));
  }

  PG.pdf.open = async function (name, bytes) {
    const pdf = await PG.pdf.load(bytes);
    const segments = [], runs = {};
    let images = 0;
    try {
      for (let n = 1; n <= pdf.numPages; n++) {
        const page = await pdf.getPage(n);
        const lines = PG.pdf.groupLines(toItems(await page.getTextContent()));
        lines.forEach((l, k) => {
          const id = 'P' + n + 'L' + (k + 1);
          segments.push({ id: id, text: l.text, where: n + '쪽' });
          runs[id] = { page: n, runs: l.runs };
        });
        images += await countImages(page);
        page.cleanup();
      }
    } finally { await pdf.destroy(); }
    const warnings = images ? ['그림 ' + images + '개는 검사하지 못했습니다.'] : [];
    return {
      format: 'pdf', name: name, ext: 'pdf', segments: segments, warnings: warnings, canSaveSame: true,
      internal: { bytes: bytes, runs: runs },
    };
  };
}
