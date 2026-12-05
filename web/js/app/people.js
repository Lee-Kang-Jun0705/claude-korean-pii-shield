// 요약 화면의 「사람 목록」과 「더 가릴 낱말」: 꼬리표 앞 낱말(고객·담당자…)을 고르고, 놓친 낱말을 직접 더한다.
'use strict';
{
  const PG = globalThis.PG;
  const h = PG.ui.h;
  const ROLES = ['사람', '고객', '담당자', '직원', '대표', '신청인', '환자', '학생', '보호자', '거래처'];

  function roleSelect(p) {
    const roles = ROLES.indexOf(p.role) < 0 ? [p.role].concat(ROLES) : ROLES;
    const sel = h('select', { class: 'input', 'aria-label': p.name + '의 꼬리표 낱말' }, roles.map((r) => h('option', { value: r, text: r, selected: r === p.role })));
    sel.addEventListener('change', () => { p.role = sel.value; });
    return h('li', {}, [h('span', { class: 'who', text: p.name, translate: 'no' }), sel]);
  }

  PG.parts.people = function () {
    const people = [];
    PG.app.state.items.forEach((it) => it.scan.people.forEach((p) => people.push(p)));
    if (!people.length) return null;
    return h('details', { class: 'block' }, [
      h('summary', { text: '찾은 사람 ' + people.length + '명의 꼬리표 낱말 고르기' }),
      h('p', { class: 'sub', text: '이름 옆에서 고객을 고르면 그 이름이 [고객A], [고객B] 처럼 바뀝니다.' }),
      h('ul', { class: 'people' }, people.map(roleSelect)),
    ]);
  };

  function addWord(input) {
    const word = input.value.trim();
    if (word.length < 2) return;
    PG.app.state.items.forEach((it) => PG.core.addWord(it.doc.segments, it.scan, word));
    PG.app.show();
  }

  PG.parts.words = function () {
    const input = h('input', { type: 'text', class: 'input', placeholder: '예: 회사 이름, 별명, 프로젝트 이름', 'aria-label': '더 가릴 낱말' });
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') addWord(input); });
    return h('section', { class: 'block' }, [
      h('h3', { text: '놓친 것이 있나요?' }),
      h('p', { class: 'sub', text: '더 가리고 싶은 낱말을 적으면 문서 전체에서 찾아 바꿉니다.' }),
      h('div', { class: 'row' }, [input, PG.ui.btn('이 낱말도 가리기', 'small', () => addWord(input))]),
    ]);
  };
}
