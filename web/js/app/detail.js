// 요약 화면의 「자세히 보기」: 찾은 곳을 빨강·노랑·초록으로 칠한 본문. 칠한 곳을 누르면 지움 → 바꿈 → 그대로로 바뀐다.
'use strict';
{
  const PG = globalThis.PG;
  const h = PG.ui.h;
  const SHOW = 200;
  const NEXT = { delete: 'mask', mask: 'keep', keep: 'delete' };
  const CLS = { delete: 'red', mask: 'yellow', keep: 'green' };
  const NAME = { delete: '지움', mask: '바꿈', keep: '그대로' };

  function span(f) {
    const title = f.kindLabel + ', 지금은 ' + NAME[f.action] + ', 누르면 바뀝니다';
    const cycle = () => { f.action = NEXT[f.action]; f.sure = true; PG.app.show(); };
    return h('button', { type: 'button', class: 'hit ' + CLS[f.action], title: title, onclick: cycle }, [PG.ui.raw(f.text), h('sup', { text: NAME[f.action] })]);
  }

  // 조각 하나를 칠해서 한 줄로
  function line(seg, found) {
    const kids = [];
    let at = 0;
    found.sort((a, b) => a.start - b.start).forEach((f) => {
      kids.push(PG.ui.raw(seg.text.slice(at, f.start)), span(f));
      at = f.end;
    });
    kids.push(PG.ui.raw(seg.text.slice(at)));
    return h('div', { class: 'line' }, [h('span', { class: 'where', text: seg.where }), h('p', {}, kids)]);
  }

  function docBlock(it) {
    const bySeg = {};
    it.scan.findings.forEach((f) => { (bySeg[f.segId] = bySeg[f.segId] || []).push(f); });
    const segs = it.doc.segments.filter((s) => bySeg[s.id]);
    const rest = segs.length > SHOW ? h('p', { class: 'note', text: '찾은 곳이 많아 앞의 ' + SHOW + '줄만 보여 줍니다. 나머지도 같은 기준으로 처리됩니다.' }) : null;
    return h('div', {}, [h('h4', { text: it.name, translate: 'no' })].concat(segs.slice(0, SHOW).map((s) => line(s, bySeg[s.id])), [rest]));
  }

  PG.parts.detail = function (st) {
    const box = h('details', { class: 'block' }, [
      h('summary', { text: '자세히 보기: 찾은 곳을 색으로 확인하고 하나씩 바꾸기' }),
      h('p', { class: 'legend' }, ['지움', '바꿈', '그대로'].map((t, i) => h('mark', { class: ['red', 'yellow', 'green'][i], text: t }))),
      h('p', { class: 'sub', text: '칠한 곳을 누르면 바뀝니다. 칠하지 않은 글자는 그대로 둡니다.' }),
    ].concat(st.items.map(docBlock)));
    if (st.detail) box.setAttribute('open', '');
    box.addEventListener('toggle', () => { st.detail = box.open; });
    return box;
  };
}
