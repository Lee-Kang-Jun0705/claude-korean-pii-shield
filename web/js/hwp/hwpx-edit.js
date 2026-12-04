// HWPX 고쳐 쓰기 (1-1): 문단 하나에서 edits 에 걸린 글자 조각(atom)만 새 XML 로 바꾼다. 나머지 run 은 그대로 둔다.
'use strict';
{
  const PG = globalThis.PG;
  const hwp = (PG.hwp = PG.hwp || {});
  const esc = PG.xml.esc;

  // edits 를 원래 글자에 적용하면 고친 글자와 정확히 같은지 (정렬·겹침 포함)
  hwp.consistent = function (orig, ch) {
    const es = ch.edits;
    if (!es || !es.length) return false;
    let out = '', at = 0;
    for (const e of es) {
      if (!(e.start >= at && e.end >= e.start && e.end <= orig.length)) return false;
      out += orig.slice(at, e.start) + e.text;
      at = e.end;
    }
    return out + orig.slice(at) === ch.text;
  };

  // 조각 하나(원래 글자 a, 문단 안 시작 위치 start)의 새 글자. 바뀐 것이 없으면 null
  function rewrite(a, start, edits) {
    const end = start + a.text.length;
    let out = '', pos = 0;
    for (const e of edits) {
      if (e.end < start || e.start >= end) continue;
      out += a.text.slice(pos, Math.max(e.start - start, 0)) + (e.start >= start ? e.text : '');
      pos = Math.max(pos, Math.min(e.end - start, a.text.length));
    }
    out += a.text.slice(pos);
    return out === a.text ? null : out;
  }

  hwp.rewrite = rewrite;
}
