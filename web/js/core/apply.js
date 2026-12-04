// 가리기 실행: 사람이 고른 action 대로 지우거나 바꿔 최종 글자(changed), 대응표, 기록, 개수를 만든다
'use strict';
{
  const PG = globalThis.PG, C = PG.core;
  const LABEL = { delete: '지움', mask: '바꿈', keep: '그대로' };

  function editText(text, edits) {
    let out = '', at = 0;
    edits.forEach((e) => { out += text.slice(at, e.start) + e.text; at = e.end; });
    return out + text.slice(at);
  }

  // result = scan 결과(화면에서 action·role 을 고친 것). 값 자체는 log 에 적지 않는다.
  C.apply = function (segments, result, opts) {
    const tg = C.makeTagger(opts && opts.table), people = {}, by = {};
    const changed = [], log = [], counts = { delete: 0, mask: 0, keep: 0, check: 0 };
    (result.people || []).forEach((p) => { people[p.id] = p; });
    result.findings.forEach((f) => (by[f.segId] = by[f.segId] || []).push(f));
    segments.forEach((seg) => {
      const edits = [];
      (by[seg.id] || []).sort((a, b) => a.start - b.start).forEach((f) => {
        if (seg.text.slice(f.start, f.end) !== f.text) throw PG.fail('찾은 결과가 지금 문서와 맞지 않습니다. 다시 찾아 주세요.');
        const action = LABEL[f.action] && f.action !== 'keep' ? f.action : 'keep';
        const tag = action === 'keep' ? '' : tg.tagFor(f, action, people[f.person]);
        counts[action]++;
        if (!f.sure) counts.check++;
        log.push({ where: seg.where, kindLabel: f.kindLabel, action: LABEL[action], tag: tag });
        if (action !== 'keep') edits.push({ start: f.start, end: f.end, text: tag, action: action });
      });
      if (edits.length) changed.push({ segId: seg.id, text: editText(seg.text, edits), edits: edits });
    });
    return { changed: changed, table: tg.table(), log: log, counts: counts };
  };
}
