// 가림 칸 가장자리 다듬기: 글자 폭은 어림이라 칸 가장자리에 걸친 글자가 있으면, 글자가 끝나는 빈 줄까지 칸을 넓힌다.
'use strict';
{
  const PG = globalThis.PG;
  PG.pdf = PG.pdf || {};

  // 칸 가운데 높이(밑줄·테두리 제외)의 x 열에 어두운 점이 있는지
  function inked(d, w, h, x) {
    if (x < 0 || x >= w) return false;
    for (let y = Math.floor(h * 0.25); y < h * 0.75; y++) {
      const i = (y * w + x) * 4;
      if (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11 < 150) return true;
    }
    return false;
  }

  // ctx: 쪽 그림(가리기 전), b: { x, y, w, h } 픽셀 칸 → 넓힌 칸
  PG.pdf.inkExpand = function (ctx, b) {
    const max = Math.round(b.h * 0.7);
    const x0 = Math.max(0, Math.floor(b.x) - max), x1 = Math.min(ctx.canvas.width, Math.ceil(b.x + b.w) + max);
    const y0 = Math.max(0, Math.floor(b.y)), h = Math.min(ctx.canvas.height - y0, Math.ceil(b.h));
    if (x1 <= x0 || h <= 0) return b;
    const d = ctx.getImageData(x0, y0, x1 - x0, h).data, w = x1 - x0;
    let l = Math.floor(b.x) - x0, r = Math.ceil(b.x + b.w) - x0;
    const l0 = l, r0 = r;
    while (l - l0 > -max && (inked(d, w, h, l) || inked(d, w, h, l - 1))) l--;
    while (r - r0 < max && (inked(d, w, h, r - 1) || inked(d, w, h, r))) r++;
    return { x: x0 + l, y: b.y, w: r - l, h: b.h };
  };
}
