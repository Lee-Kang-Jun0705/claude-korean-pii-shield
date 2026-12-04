// 더 가릴 낱말: 그 낱말이 나오는 모든 곳을 finding(kind 'custom', yellow, mask, sure)으로 더한다
'use strict';
{
  const C = globalThis.PG.core;
  const overlap = (a, b) => a.start < b.end && b.start < a.end;

  // 이미 찾은 빨강과 겹치면 건드리지 않는다. 겹친 노랑이 같은 범위면 그것을 mask 로 올리고, 다르면 낱말 쪽으로 바꾼다.
  C.addWord = function (segments, result, word) {
    const w = String(word == null ? '' : word).trim(), K = C.kinds.custom, key = w.toLowerCase();
    if (!w) return result;
    let n = result.findings.reduce((m, f) => Math.max(m, parseInt(String(f.id).slice(1), 10) || 0), 0);
    segments.forEach((seg) => {
      const low = seg.text.toLowerCase();
      for (let s = low.indexOf(key); s >= 0; s = low.indexOf(key, s + key.length)) {
        const h = { start: s, end: s + w.length };
        const over = result.findings.filter((f) => f.segId === seg.id && overlap(f, h));
        if (over.some((f) => f.level === 'red')) continue;
        if (over.length === 1 && over[0].start === s && over[0].end === h.end) { over[0].action = 'mask'; over[0].sure = true; continue; }
        result.findings = result.findings.filter((f) => over.indexOf(f) < 0);
        result.findings.push({ id: 'f' + (++n), segId: seg.id, start: s, end: h.end, text: seg.text.slice(s, h.end), kind: 'custom',
          kindLabel: K.label, level: K.level, action: 'mask', sure: true, why: K.why, law: K.law, person: null });
      }
    });
    const order = {};
    segments.forEach((s, i) => { order[s.id] = i; });
    result.findings.sort((a, b) => order[a.segId] - order[b.segId] || a.start - b.start);
    return result;
  };
}
