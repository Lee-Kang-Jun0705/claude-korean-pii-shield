// PDF 로 내보내기: 다른 형식의 글을 A4 쪽 그림에 줄바꿈하며 그려 같은 PDF 쓰기로 묶는다.
'use strict';
{
  const PG = globalThis.PG;
  PG.pdf = PG.pdf || {};
  const S = 2, W = 595, H = 842, M = 56, SIZE = 11, LEAD = 18;

  PG.pdf.exporter = async function (doc, finalSegments) {
    const lines = PG.util.toLines(finalSegments).map((l) => l.replace(/\t/g, '    '));
    const pages = [];
    let c = null, y = 0;
    const flush = async () => {
      if (!c) return;
      pages.push({ w: W, h: H, pw: c.cv.width, ph: c.cv.height, jpeg: await PG.pdf.canvasJpeg(c.cv, 0.92) });
      c.cv.width = c.cv.height = 0;
      c = null;
    };
    const fresh = () => {
      c = PG.pdf.newCanvas(W * S, H * S);
      c.ctx.font = SIZE * S + 'px ' + PG.pdf.FONT;
      c.ctx.fillStyle = '#111';
      c.ctx.textBaseline = 'alphabetic';
      y = M;
    };
    for (const line of lines.length ? lines : ['']) {
      if (!c) fresh();
      const measure = (t) => c.ctx.measureText(t).width / S;
      for (const part of PG.pdf.wrap(line, measure, W - 2 * M)) {
        if (y + LEAD > H - M) { await flush(); fresh(); }
        c.ctx.fillText(part, M * S, (y + SIZE) * S);
        y += LEAD;
      }
    }
    await flush();
    const note = 'PDF 로 내보낸 글은 쪽 그림이라 긁어 복사할 수 없습니다. 표·서식·그림은 담기지 않습니다.';
    return { bytes: PG.pdf.write(pages), ext: 'pdf', mime: PG.MIME.pdf, warnings: [note] };
  };
}
