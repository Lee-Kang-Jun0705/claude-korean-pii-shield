// 글자 조각 → 줄: pdf.js 가 준 글자 덩어리를 같은 줄(기준선이 비슷한 것)끼리 왼쪽부터 묶는다.
'use strict';
{
  const PG = globalThis.PG;
  PG.pdf = PG.pdf || {};

  // items: [{ str, x, y, w, h }] (PDF 쪽 좌표, y 는 기준선) → [{ text, runs: [{ start, end, x, y, w, h }] }] 위에서 아래로
  PG.pdf.groupLines = function (items) {
    const sorted = items.filter((it) => it.str !== '').sort((a, b) => b.y - a.y);
    const rows = [];
    sorted.forEach((it) => {
      const row = rows[rows.length - 1];
      const tol = 0.45 * Math.max(1, Math.min(it.h, row ? row.h : it.h));
      if (row && Math.abs(row.y - it.y) <= tol) row.items.push(it);
      else rows.push({ y: it.y, h: it.h, items: [it] });
    });
    const lines = [];
    rows.forEach((row) => {
      let text = '';
      let prev = null;
      const runs = [];
      row.items.sort((a, b) => a.x - b.x).forEach((it) => {
        const gap = prev ? it.x - (prev.x + prev.w) : 0;
        const glued = prev && (/\s$/.test(prev.str) || /^\s/.test(it.str));
        if (prev && gap > 0.25 * Math.max(1, it.h) && !glued) text += ' ';
        runs.push({ start: text.length, end: text.length + it.str.length, x: it.x, y: it.y, w: it.w, h: it.h });
        text += it.str;
        prev = it;
      });
      if (text.trim()) lines.push({ text: text, runs: runs });
    });
    return lines;
  };
}
