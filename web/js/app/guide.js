// 「사용설명서」 화면: 설명서 장을 차례로 펼쳐 스크롤하며 따라 하게 하고, PDF 를 따로 받게 한다.
// 장 글은 guide-data-N.js(도구/make-tab.mjs 가 만듦), 그림과 PDF 는 web/guide/ 에 있다.
'use strict';
{
  const PG = globalThis.PG;
  const h = PG.ui.h;
  const guides = {};   // 말마다 한 번만 읽는다

  const list = (a) => (a ? h('ol', { class: 'g-steps' }, a.map((s) => h('li', { text: s }))) : null);
  const box = (cls, s) => (s ? h('p', { class: cls, text: s }) : null);
  const shot = (src, alt, tall) => h('img', { class: 'g-shot' + (tall ? ' tall' : ''), src: src, alt: alt });

  function colors(p) {
    const chip = (r) => h('td', {}, [h('span', { class: 'g-chip ' + r[0], text: r[1] })]);
    const row = (r) => h('tr', {}, [chip(r), h('td', { text: r[2] }), h('td', { text: r[3] })]);
    return [h('p', { text: p.lead }), h('table', { class: 'g-table' }, p.rows.map(row))].concat(p.notes.map((s) => box('g-tip', s)));
  }

  function body(p) {
    if (p.kind === 'colors') return colors(p);
    if (p.kind === 'compare') {
      const fig = (x) => h('figure', {}, [shot(x[0], x[1]), h('figcaption', { text: x[1] })]);
      return [h('div', { class: 'g-two' }, p.imgs.map(fig)), list(p.steps)];
    }
    const code = p.code ? h('pre', { class: 'g-code', text: p.code }) : null;
    const img = p.img ? shot(p.img, p.title, p.tall) : null;
    return (p.kind === 'text' ? [list(p.steps), code, img] : [img, list(p.steps)]).concat([box('g-tip', p.tip), box('g-warn', p.warn)]);
  }

  function page(p) {
    return h('section', { class: 'g-page' }, [h('div', { class: 'g-label', text: p.label }), h('h3', { text: p.title })].concat(body(p)));
  }

  PG.views.guide = function (view) {
    const lang = PG.i18n.lang, raw = (PG.guideRaws || {})[lang] || PG.guideRaw || [];   // 화면 말의 설명서, 없으면 한국어
    const guide = guides[lang] || (guides[lang] = JSON.parse(raw.join('') || '{"pages":[]}'));
    const cover = guide.pages[0];
    view.appendChild(h('h2', { text: '사용설명서' }));
    if (!cover) { view.appendChild(h('p', { class: 'errors', text: '설명서를 불러오지 못했습니다. 폴더를 통째로 다시 받아 주세요.' })); return; }
    view.appendChild(h('p', { class: 'sub', text: cover.sub + '. 아래로 내리면서 차례대로 따라 하면 됩니다.' }));
    // 크로미움은 바로 내려받고, 사파리 계열은 PDF 를 새 창에 연다. 어느 쪽이든 검사 화면은 그대로 남는다.
    const file = guide.pdf || 'guide/개인정보가림막-사용설명서.pdf', pdf = { class: 'btn primary big', href: file, download: file.split('/').pop() };
    Object.assign(pdf, { target: '_blank', rel: 'noopener' });
    view.appendChild(h('a', Object.assign(pdf, { text: '사용설명서 PDF 받기' })));
    view.appendChild(h('p', { class: 'note', text: 'PDF 가 새 창에 열리면 그 창에서 저장하거나 인쇄하세요. 화면 속 이름과 번호는 모두 지어낸 연습용입니다.' }));
    guide.pages.slice(1).forEach((p) => view.appendChild(page(p)));
  };
}
