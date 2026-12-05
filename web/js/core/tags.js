// 꼬리표 만들기: 같은 원래 값은 같은 꼬리표, 대응표(table)를 이어 쓴다. Z 다음은 AA.
'use strict';
{
  const PG = globalThis.PG, C = PG.core;
  const KEY = (kind, original) => kind + '\u0000' + original;
  const T = (s) => (PG.i18n ? PG.i18n.t(s) : s);   // 꼬리표 낱말도 화면 말을 따른다

  // 대응표를 받아 꼬리표를 나눠 주는 도구. tagFor(finding, action, person) → '[고객A]', table() → 이어 쓸 표
  C.makeTagger = function (table) {
    const entries = ((table && table.entries) || []).map((e) => Object.assign({}, e));
    const byKey = {}, used = {}, base = {}, owner = {}, bases = {}, next = {};
    entries.forEach((e) => {
      byKey[KEY(e.kind, e.original)] = e;
      used[e.tag] = true;
      if (e.person) base[e.person] = true;
      if (e.kind === 'name') owner[e.original] = e.person;
    });
    function personBase(p) {   // 그 사람의 꼬리표 이름(고객A). 표에 이미 있으면 그대로, 없으면 역할 + 다음 글자
      if (bases[p.id]) return bases[p.id];
      let b = owner[p.name];
      for (let i = 0; !b; i++) { const c = T(p.role || '사람') + PG.util.colName(i); if (!base[c]) b = c; }
      base[b] = true;
      owner[p.name] = b;
      return (bases[p.id] = b);
    }
    function free(prefix, n) {   // 아직 안 쓴 꼬리표: n 이 0 이면 번호 없이 먼저 시도
      for (let i = Math.max(n, next[prefix] || 0); ; i++) {   // 안 쓴 번호부터 찾아 같은 표 안에서 느려지지 않게 한다
        const t = prefix + (i || '') + ']';
        if (!used[t]) { next[prefix] = i; return t; }
      }
    }
    function tagFor(f, action, p) {
      if (action === 'delete') return '[' + T('삭제') + ':' + T(f.kindLabel) + ']';
      const old = byKey[KEY(f.kind, f.text)];
      if (old) return old.tag;
      const short = T(C.kinds[f.kind].short), pb = p ? personBase(p) : null;
      const tag = f.kind === 'name' && pb ? '[' + pb + ']' : pb ? free('[' + pb + '·' + short, 0) : free('[' + short, 1);
      const e = { tag: tag, kind: f.kind, original: f.text, person: pb };
      entries.push(e);
      byKey[KEY(f.kind, f.text)] = e;
      used[tag] = true;
      return tag;
    }
    return { tagFor: tagFor, table: () => ({ version: 1, entries: entries.slice() }) };
  };
}
