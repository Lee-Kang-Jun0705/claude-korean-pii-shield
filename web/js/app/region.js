// 따를 나라 고르기: 2단계 화면 위쪽의 고르기 칸. 고른 나라는 이 브라우저에 기억하고, 주소 끝에 #region=jp 가 있으면 그것을 먼저 따른다.
'use strict';
{
  const PG = globalThis.PG, C = PG.core, KEY = 'pg-region';

  // 나라를 바꾸면 화면 말도 그 나라 말로 바꾸고, 머리글의 고르기 칸도 맞춘다.
  function apply(id) {
    const r = C.setRegion(id), top = document.getElementById('top-region');
    PG.i18n.setLang(PG.i18n.langOf(r));
    if (top) top.value = r;
    return r;
  }

  PG.app.setRegion = function (id) {
    const r = apply(id);
    try { localStorage.setItem(KEY, r); } catch (e) { /* 기억하지 못해도 이번 화면에서는 그 나라로 찾는다 */ }
    return r;
  };

  // 화면을 열 때: 주소의 #region= → 기억한 나라 → 한국
  PG.app.initRegion = function () {
    const m = /(?:^#|&)region=([a-z]{2})/.exec(location.hash || '');
    let saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) { saved = null; }
    if (m) PG.app.setRegion(m[1]);
    else apply(saved || 'kr');
  };

  PG.app.regionBox = function () {
    const h = PG.ui.h, ids = Object.keys(C.regions);
    const note = h('p', { class: 'note', text: C.regions[C.region].note });
    const sel = h('select', { class: 'input', id: 'region', onchange: () => { PG.app.setRegion(sel.value); PG.app.show(); } },
      ids.map((id) => h('option', { value: id, text: C.regions[id].name + ' · ' + C.regions[id].law })));
    sel.value = C.region;
    return h('div', { class: 'region' }, [h('label', { for: 'region', text: '어느 나라 법을 따를까요? ' }), sel, note]);
  };

  // 머리글 오른쪽의 나라·말 고르기: 어느 화면에서든 바꿀 수 있다. 말 이름은 그 나라 말로 두어 번역하지 않는다.
  const NATIVE = { kr: '한국 · 한국어', us: 'USA (California) · English', eu: 'EU · English', jp: '日本 · 日本語', cn: '中国 · 中文' };
  PG.app.topRegion = function () {
    const h = PG.ui.h, ids = Object.keys(C.regions);
    const sel = h('select', { class: 'input', id: 'top-region', translate: 'no', 'aria-label': 'Country · 나라 · 国', style: 'float:right;width:auto;margin-left:8px',
      onchange: () => { PG.app.setRegion(sel.value); PG.app.show(); } }, ids.map((id) => h('option', { value: id, text: NATIVE[id] || id })));
    return sel;
  };
}
