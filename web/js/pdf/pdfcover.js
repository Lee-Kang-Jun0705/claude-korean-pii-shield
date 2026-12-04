// 가림 칸 계산: 조각 글자의 [start,end) 가 쪽의 어느 네모인지 어림해 넉넉히 덮을 칸을 만든다.
'use strict';
{
  const PG = globalThis.PG;
  PG.pdf = PG.pdf || {};

  // 글자 하나의 폭 비율(글자 크기 대비). 글꼴 정보가 없어 한글은 넓게, 숫자·영문은 좁게 어림한다.
  PG.pdf.weight = function (ch) {
    const c = ch.charCodeAt(0);
    if (c >= 0x2e80) return 1;
    if (/[0-9]/.test(ch)) return 0.6;
    if (/[ijl.,:;'|!\s()]/.test(ch)) return 0.3;
    if (ch === '-' || ch === '/') return 0.38;
    if (/[mwMW@]/.test(ch)) return 0.85;
    return /[A-Z]/.test(ch) ? 0.66 : 0.54;
  };

  function sliceX(run, text, s, e) {
    const w = Array.from(text.slice(run.start, run.end), PG.pdf.weight);
    const sum = w.reduce((a, b) => a + b, 0) || 1;
    const at = (k) => w.slice(0, k).reduce((a, b) => a + b, 0) / sum;
    return [run.x + run.w * at(s - run.start), run.x + run.w * at(e - run.start)];
  }

  // runs: 조각의 글자 위치 목록, edits: [{ start, end, text, action }] → [{ x1, y1, x2, y2, action, label }] (PDF 쪽 좌표, y1 < y2)
  PG.pdf.coverRects = function (runs, text, edits) {
    const rects = [];
    edits.forEach((ed) => {
      let r = null;
      runs.forEach((run) => {
        const s = Math.max(ed.start, run.start), e = Math.min(ed.end, run.end);
        if (s >= e) return;
        const [x1, x2] = sliceX(run, text, s, e);
        const pad = Math.min(0.3 * run.h + 0.02 * run.w, 0.6 * run.h);
        const box = { x1: x1 - pad, x2: x2 + pad, y1: run.y - 0.28 * run.h, y2: run.y + 1.0 * run.h };
        r = r ? { x1: Math.min(r.x1, box.x1), x2: Math.max(r.x2, box.x2), y1: Math.min(r.y1, box.y1), y2: Math.max(r.y2, box.y2) } : box;
      });
      if (r) rects.push(Object.assign(r, { action: ed.action, label: ed.text }));
    });
    return rects;
  };
}
