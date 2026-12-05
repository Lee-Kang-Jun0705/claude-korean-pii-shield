// 찾기 실행: 종류별 규칙으로 후보를 모으고 겹침을 정리한 뒤, 같은 이름을 한 사람으로 묶어 결과를 만든다
'use strict';
{
  const PG = globalThis.PG, C = PG.core, U = C.u;
  const ORDER = ['password', 'rrn', 'frn', 'cnid', 'ssn', 'card', 'driver', 'mynumber', 'passport', 'email', 'phone', 'address', 'account', 'birth', 'name', 'etc',
    'sensitive', 'custom'];
  const overlap = (a, b) => a.start < b.end && b.start < a.end;

  // 겹치면 종류 순서(그다음 긴 것)로 하나만 남긴다. 꼬리표 안의 글자는 다시 잡지 않는다. keep 은 이미 확정된 후보.
  C.resolve = function (text, hits, keep) {
    const tags = U.tagRanges(text).map((t) => ({ start: t[0], end: t[1] })), out = (keep || []).slice();
    hits.slice().sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind) || (b.end - b.start) - (a.end - a.start) || a.start - b.start)
      .forEach((h) => { if (!tags.some((t) => overlap(h, t)) && !out.some((o) => overlap(h, o))) out.push(h); });
    return out.sort((a, b) => a.start - b.start);
  };

  function finding(seg, h, id, purpose) {
    const K = C.kinds[h.kind];
    const action = K.level === 'red' ? 'delete' : (purpose === 'inside' ? 'keep' : 'mask');
    return { id: id, segId: seg.id, start: h.start, end: h.end, text: seg.text.slice(h.start, h.end), kind: h.kind, kindLabel: K.label,
      level: K.level, action: action, sure: h.sure !== false, why: K.why, law: K.law, person: null };
  }

  // opts = { purpose: 'inside' | 'outside' | 'ai', table?, words? } → { findings, people }
  C.scan = function (segments, opts) {
    opts = opts || {};
    const purpose = opts.purpose || 'inside', fs = [], hints = {};
    const nctx = C.nameCtx(segments);
    const per = segments.map((seg) => C.resolve(seg.text, C.hitsOf(seg, nctx).concat(C.nameHits(seg, nctx))));
    C.sameNames(segments, per, opts.table);
    segments.forEach((seg, i) => per[i].forEach((h) => {
      const f = finding(seg, h, 'f' + (fs.length + 1), purpose);
      hints[f.id] = h.hint;
      fs.push(f);
    }));
    const result = { findings: fs, people: C.link(segments, fs, hints) };
    (opts.words || []).forEach((w) => C.addWord(segments, result, w));
    return result;
  };
}
