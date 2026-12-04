// 되돌리기: 꼬리표를 대응표의 원래 값으로 바꾼다. [삭제:…] 꼬리표는 값이 없으니 그대로 둔다.
'use strict';
{
  const C = globalThis.PG.core;
  const TAGGED = /\[[^\[\]\n]{1,30}\]/g;

  // 바뀐 자리(edits)와 되돌린 글자를 함께 돌려준다
  function spans(text, table) {
    const map = {};
    ((table && table.entries) || []).forEach((e) => { if (e.tag && e.original != null) map[e.tag] = e.original; });
    const edits = [];
    let out = '', at = 0;
    for (const m of String(text).matchAll(TAGGED)) {
      if (!Object.prototype.hasOwnProperty.call(map, m[0])) continue;
      edits.push({ start: m.index, end: m.index + m[0].length, text: map[m[0]], action: 'mask' });
      out += text.slice(at, m.index) + map[m[0]];
      at = m.index + m[0].length;
    }
    return { text: out + String(text).slice(at), edits: edits };
  }
  C.restoreText = function (text, table) {
    const r = spans(text, table);
    return { text: r.text, count: r.edits.length };
  };
  C.restoreSegments = function (segments, table) {
    const changed = [];
    segments.forEach((seg) => {
      const r = spans(seg.text, table);
      if (r.edits.length) changed.push({ segId: seg.id, text: r.text, edits: r.edits });
    });
    return changed;
  };
}
