// 가림 칸 그리기: 지움은 검은 칸, 바꿈은 흰 칸에 테두리와 꼬리표 글자(칸에 맞게 줄여서).
'use strict';
{
  const PG = globalThis.PG;
  PG.pdf = PG.pdf || {};
  PG.pdf.FONT = "-apple-system, 'Malgun Gothic', 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif";

  // ctx: 캔버스, b: { x, y, w, h } 픽셀 칸, r: coverRects 가 만든 칸 ({ action, label })
  PG.pdf.drawCover = function (ctx, b, r) {
    if (r.action !== 'mask') { ctx.fillStyle = '#000'; ctx.fillRect(b.x, b.y, b.w, b.h); return; }
    ctx.fillStyle = '#fff';
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(b.x + 0.75, b.y + 0.75, b.w - 1.5, b.h - 1.5);
    let size = Math.max(6, Math.floor(b.h * 0.6));
    const setFont = () => { ctx.font = size + 'px ' + PG.pdf.FONT; };
    setFont();
    while (size > 6 && ctx.measureText(r.label).width > b.w - 6) { size -= 1; setFont(); }
    ctx.save();
    ctx.beginPath();
    ctx.rect(b.x + 1, b.y + 1, b.w - 2, b.h - 2);
    ctx.clip();
    ctx.fillStyle = '#111';
    ctx.textBaseline = 'middle';
    ctx.fillText(r.label, b.x + 3, b.y + b.h / 2);
    ctx.restore();
  };
}
