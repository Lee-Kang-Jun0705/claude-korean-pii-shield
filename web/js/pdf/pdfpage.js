// 쪽을 그림으로: 쪽을 캔버스에 2배 크기로 그리고, 가림 칸을 덮은 뒤 JPEG 로 바꾼다.
'use strict';
{
  const PG = globalThis.PG;
  PG.pdf = PG.pdf || {};
  const SCALE = 2;

  PG.pdf.canvasJpeg = async function (cv, quality) {
    const blob = await new Promise((res) => cv.toBlob(res, 'image/jpeg', quality));
    if (!blob) throw PG.fail('쪽을 그림으로 만들지 못했습니다. 쪽이 너무 클 수 있습니다.');
    return new Uint8Array(await blob.arrayBuffer());
  };

  PG.pdf.newCanvas = function (w, h) {
    const cv = document.createElement('canvas');
    cv.width = Math.ceil(w);
    cv.height = Math.ceil(h);
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, cv.width, cv.height);
    return { cv: cv, ctx: ctx };
  };

  // page: pdf.js 쪽, rects: coverRects 가 만든 칸 → { w, h, pw, ph, jpeg } (PG.pdf.write 에 그대로 넣는다)
  PG.pdf.pageImage = async function (page, rects) {
    const vp = page.getViewport({ scale: SCALE });
    const c = PG.pdf.newCanvas(vp.width, vp.height);
    await page.render({ canvasContext: c.ctx, viewport: vp }).promise;
    const boxes = [];
    rects.forEach((r) => {
      const v = vp.convertToViewportRectangle([r.x1, r.y1, r.x2, r.y2]);
      const x = Math.min(v[0], v[2]), y = Math.min(v[1], v[3]);
      boxes.push([{ x: x, y: y, w: Math.abs(v[2] - v[0]), h: Math.abs(v[3] - v[1]) }, r]);
    });
    // 넓히는 계산은 아직 아무것도 덮지 않은 그림에서 모두 끝낸 뒤에 덮는다
    boxes.map((p) => [PG.pdf.inkExpand(c.ctx, p[0]), p[1]]).forEach((p) => PG.pdf.drawCover(c.ctx, p[0], p[1]));
    const jpeg = await PG.pdf.canvasJpeg(c.cv, 0.9);
    const out = { w: vp.width / SCALE, h: vp.height / SCALE, pw: c.cv.width, ph: c.cv.height, jpeg: jpeg };
    c.cv.width = c.cv.height = 0;
    return out;
  };
}
