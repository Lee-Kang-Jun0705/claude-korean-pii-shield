// 한 번 이름으로 잡힌 글자(그리고 이어 쓰는 대응표의 이름)는 문서의 다른 곳에 나와도 같은 이름으로 잡는다
'use strict';
{
  const C = globalThis.PG.core;
  const sliceOf = (seg, h) => seg.text.slice(h.start, h.end);

  // per[i] = i번째 조각의 후보 목록(여기서 고쳐 쓴다). 이름 하나의 확실함은 나온 곳 중 한 곳이라도 확실하면 확실.
  C.sameNames = function (segments, per, table) {
    const known = {};
    const note = (n, sure, hint) => {
      const k = known[n] || (known[n] = { sure: false, hint: [] });
      k.sure = k.sure || sure;
      k.hint = k.hint.concat(hint);
    };
    segments.forEach((seg, i) => per[i].forEach((h) => { if (h.kind === 'name') note(sliceOf(seg, h), h.sure, h.hint || []); }));
    ((table && table.entries) || []).forEach((e) => {
      if (e.kind === 'name' && e.original) note(e.original, true, [String(e.person || '').replace(/[A-Z]+$/, '')]);
    });
    segments.forEach((seg, i) => {
      per[i].forEach((h) => { if (h.kind === 'name') { const k = known[sliceOf(seg, h)]; h.sure = k.sure; h.hint = k.hint; } });
      const more = [];
      Object.keys(known).forEach((n) => {
        for (let s = seg.text.indexOf(n); s >= 0; s = seg.text.indexOf(n, s + n.length)) {
          if (!C.np.fits(seg.text, s, s + n.length)) continue;
          more.push({ start: s, end: s + n.length, kind: 'name', sure: known[n].sure, hint: known[n].hint });
        }
      });
      per[i] = C.resolve(seg.text, more, per[i]);
    });
  };
}
