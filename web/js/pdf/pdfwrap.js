// 줄바꿈: 글자 폭을 재는 함수(measure)를 받아 정해진 폭 안에서 줄을 나눈다. 영문은 낱말 사이, 한글은 아무 글자 사이에서 끊는다.
'use strict';
{
  const PG = globalThis.PG;
  PG.pdf = PG.pdf || {};

  // text 한 줄 → 여러 줄 (빈 글은 [''])
  PG.pdf.wrap = function (text, measure, maxW) {
    const out = [];
    let line = '';
    let brk = -1;
    for (const ch of text) {
      if (line && measure(line + ch) > maxW) {
        const cut = brk > 0 && ch !== ' ' && /[ -~]$/.test(line) ? brk : line.length;
        out.push(line.slice(0, cut).trimEnd());
        line = line.slice(cut).trimStart();
        brk = -1;
      }
      if (ch === ' ' && line) brk = line.length;
      line += ch;
    }
    out.push(line);
    return out;
  };
}
