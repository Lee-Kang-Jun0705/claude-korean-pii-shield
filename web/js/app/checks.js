// 요약 화면의 「확인 필요」: 규칙만으로 확신하지 못한 곳을 하나씩 보여 주고 지움·바꿈·그대로 가운데 고르게 한다.
'use strict';
{
  const PG = globalThis.PG;
  const h = PG.ui.h;
  const SHOW = 40;

  // 찾은 글자의 앞뒤를 조금 붙여 보여 준다.
  function context(seg, f) {
    return h('p', { class: 'ctx', translate: 'no' }, [
      PG.ui.clip(seg.text.slice(Math.max(0, f.start - 25), f.start), 30),
      h('mark', { class: f.level, text: f.text }),
      PG.ui.clip(seg.text.slice(f.end, f.end + 25), 30),
    ]);
  }

  function answer(f, action) { f.action = action; f.sure = true; PG.app.show(); }

  function card(x) {
    const seg = PG.app.segOf(x.it, x.f);
    const buttons = PG.app.ACTIONS.map((a) => {
      const label = a.label + (a.id === x.f.action ? ' (추천)' : '');
      return PG.ui.btn(label, 'small ' + a.cls, () => answer(x.f, a.id));
    });
    return h('div', { class: 'card' }, [
      h('p', { class: 'q' }, [h('span', { class: 'kind', text: x.f.kindLabel }), PG.ui.raw(PG.ui.clip(x.f.text, 40))]),
      context(seg, x.f),
      h('p', { class: 'why', text: seg.where + ': ' + x.f.why }),
      h('div', { class: 'row' }, buttons),
    ]);
  }

  PG.parts = PG.parts || {};
  PG.parts.checks = function () {
    const open = PG.app.allFindings().filter((x) => !x.f.sure);
    if (!open.length) return null;
    const all = PG.ui.btn('남은 ' + open.length + '곳 모두 추천대로', 'ghost', () => { open.forEach((x) => { x.f.sure = true; }); PG.app.show(); });
    const more = open.length > SHOW ? h('p', { class: 'note', text: '먼저 ' + SHOW + '곳만 보여 줍니다. 답하면 다음 것이 나옵니다.' }) : null;
    return h('section', { class: 'block' }, [
      h('h3', { text: '확인이 필요한 곳 ' + open.length }),
      h('p', { class: 'sub', text: '자동으로 판단하기 어려운 곳입니다. 하나씩 골라 주세요.' }),
      h('div', {}, open.slice(0, SHOW).map(card)), more, all,
    ]);
  };
}
