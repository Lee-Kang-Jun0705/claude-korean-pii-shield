// HWPX 조각 만들기: 훑은 문단들을 사람이 읽는 순서의 조각(segment)으로 바꾼다. 같은 메모는 한 조각으로 묶는다.
'use strict';
{
  const PG = globalThis.PG;
  const hwp = (PG.hwp = PG.hwp || {});

  // parts → { segments, targets: { 조각 id: [{ pi, atoms, text }] } } (메모는 본문 쪽 필드에 같은 글이 한 번 더 들어 있어 한 조각이 두 곳을 고친다)
  hwp.segments = function (parts) {
    const st = hwp.segPrep(parts), segs = [], targets = {}, twins = {}, late = [];
    const add = (p, pi) => {
      const s = hwp.segMake(p, pi, st);
      segs.push(s);
      targets[s.id] = [{ pi: pi, atoms: p.atoms, text: p.text }];
      return s;
    };
    parts.forEach((pt, pi) => pt.paras.forEach((p) => {
      if (!p.text.trim()) return;
      if (p.area === 'memofield' && p.memo && p.memo.id) late.push([p, pi]);
      else { const s = add(p, pi); if (p.area === 'memo' && p.memo.id) twins[p.memo.id + '#' + p.memo.idx] = s; }
    }));
    late.forEach(([p, pi]) => {
      const tw = twins[p.memo.id + '#' + p.memo.idx];
      if (tw && tw.text === p.text) targets[tw.id].push({ pi: pi, atoms: p.atoms, text: p.text });
      else add(p, pi);
    });
    return { segments: segs, targets: targets };
  };
}
