// 따를 나라 고르기: 2단계 화면 위쪽의 고르기 칸. 고른 나라는 이 브라우저에 기억하고, 주소 끝에 #region=jp 가 있으면 그것을 먼저 따른다.
'use strict';
{
  const PG = globalThis.PG, C = PG.core, KEY = 'pg-region';

  PG.app.setRegion = function (id) {
    const r = C.setRegion(id);
    try { localStorage.setItem(KEY, r); } catch (e) { /* 기억하지 못해도 이번 화면에서는 그 나라로 찾는다 */ }
    return r;
  };

  // 화면을 열 때: 주소의 #region= → 기억한 나라 → 한국
  PG.app.initRegion = function () {
    const m = /(?:^#|&)region=([a-z]{2})/.exec(location.hash || '');
    let saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) { saved = null; }
    if (m) PG.app.setRegion(m[1]);
    else C.setRegion(saved || 'kr');
  };

  PG.app.regionBox = function () {
    const h = PG.ui.h, ids = Object.keys(C.regions);
    const note = h('p', { class: 'note', text: C.regions[C.region].note });
    const sel = h('select', { class: 'input', id: 'region', onchange: () => { note.textContent = C.regions[PG.app.setRegion(sel.value)].note; } },
      ids.map((id) => h('option', { value: id, text: C.regions[id].name + ' · ' + C.regions[id].law })));
    sel.value = C.region;
    return h('div', { class: 'region' }, [h('label', { for: 'region', text: '어느 나라 법을 따를까요? ' }), sel, note]);
  };
}
