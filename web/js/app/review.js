// 3단계 화면: 요약 — 지움·바꿈·확인 필요가 몇 곳인지 먼저 보여 주고, 큰 단추 하나로 만든다.
'use strict';
{
  const PG = globalThis.PG;
  const h = PG.ui.h;

  function tile(n, label, cls) { return h('div', { class: 'tile ' + cls }, [h('b', { text: String(n) }), h('span', { text: label })]); }

  function fileNotes(st) {
    const notes = [];
    st.items.forEach((it) => (it.doc.warnings || []).forEach((w) => notes.push(it.name + ': ' + w)));
    st.errors.forEach((e) => notes.push(e));
    return notes.length ? h('ul', { class: 'notes' }, notes.map((t) => h('li', { text: t }))) : null;
  }

  function goButton(c) {
    if (c.check) return h('p', { class: 'note', text: '확인이 필요한 ' + c.check + '곳에 답하면 만들 수 있습니다.' });
    return PG.ui.btn('이대로 가린 문서 만들기', 'primary big', () => PG.app.build());
  }

  PG.views.review = function (view, st) {
    const c = PG.app.counts();
    const nothing = !(c.delete + c.mask + c.keep + c.check);
    view.appendChild(h('h2', { text: '3. 찾은 결과입니다' }));
    view.appendChild(h('div', { class: 'tiles' }, [
      tile(c.delete, '지움', 'red'), tile(c.mask, '바꿈', 'yellow'), tile(c.keep, '그대로', 'green'), tile(c.check, '확인 필요', 'ask'),
    ]));
    if (nothing) view.appendChild(h('p', { class: 'note', text: '개인정보로 보이는 곳을 찾지 못했습니다. 이름처럼 규칙으로 찾기 어려운 것은 아래에서 직접 더해 주세요.' }));
    [fileNotes(st), PG.parts.checks(), goButton(c), PG.parts.people(), PG.parts.words(), PG.parts.detail(st)].forEach((n) => { if (n) view.appendChild(n); });
    view.appendChild(PG.ui.btn('처음으로', 'ghost', PG.app.reset));
  };
}
