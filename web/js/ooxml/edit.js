// 문단 안 글자 고치기: edits 범위에 걸친 글자 조각(run)만 바꿔서 굵게·색 같은 서식을 지킨다.
'use strict';
{
  const PG = globalThis.PG;
  const ox = (PG.ooxml = PG.ooxml || {});

  // 조각마다 문단 안의 [a,b) 자리를 매긴다 (탭·줄바꿈은 글자 1개로 센다)
  function span(nodes) { let at = 0; nodes.forEach((n) => { n.a = at; at += n.text.length; n.b = at; }); }

  // 고친 곳(edit)마다 걸친 조각에 「지우기·넣기」를 나눠 준다. 새 글자는 시작이 들어 있는 조각이 맡는다.
  function pieces(real, edits) {
    const ops = real.map(() => []);
    edits.forEach((ed) => {
      let k = real.findIndex((n) => n.b > ed.start);
      if (k < 0) k = real.length - 1;
      real.forEach((n, j) => {
        const s = Math.max(ed.start, n.a), e = Math.min(ed.end, n.b);
        if (e > s) ops[j].push({ s: s - n.a, e: e - n.a, t: j === k ? ed.text : '' });
        else if (j === k) { const x = Math.min(Math.max(ed.start - n.a, 0), n.text.length); ops[j].push({ s: x, e: x, t: ed.text }); }
      });
    });
    return ops;
  }
  const apply = (n, ops) => ops.slice().sort((x, y) => y.s - x.s || y.e - x.e).reduce((t, o) => t.slice(0, o.s) + o.t + t.slice(o.e), n.text);

  // 고쳐야 할 글자 조각 목록: [{ n, text }]. edits 로 맞춰 봐서 결과가 ch.text 와 다르면 첫 조각에 통째로 넣는다.
  ox.nodeEdits = function (para, ch) {
    span(para.nodes);
    const real = para.nodes.filter((n) => !n.virtual);
    if (!real.length) return [];
    const ops = pieces(real, ch.edits || []);
    let texts = real.map((n, j) => apply(n, ops[j]));
    let j = 0;
    const joined = para.nodes.map((n) => (n.virtual ? n.text : texts[j++])).join('');
    if (joined !== ch.text) texts = real.map((n, k) => (k ? '' : ch.text));
    return real.map((n, k) => ({ n: n, text: texts[k] })).filter((x) => x.text !== x.n.text);
  };

  // 고친 조각을 XML 에 되돌려 넣는다 (뒤에서부터 바꿔 앞쪽 자리가 밀리지 않게)
  ox.patch = function (xml, pfx, list) {
    return list.slice().sort((x, y) => y.n.ts - x.n.ts).reduce((s, it) => {
      const n = it.n;
      const open = /xml:space=/.test(n.open) ? n.open : n.open.replace(/>$/, ' xml:space="preserve">');
      return s.slice(0, n.ts) + open + PG.xml.esc(it.text) + '</' + pfx + ':t>' + s.slice(n.te);
    }, xml);
  };
}
