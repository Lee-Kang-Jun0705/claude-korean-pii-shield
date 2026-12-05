// 화면 말 바꾸기(2): 화면에 들어온 글자를 고른 말로 바꾼다. translate="no" 안(넣은 문서의 글·파일 이름)은 두고, 원문은 기억해 말을 다시 바꿀 때 쓴다.
'use strict';
{
  const I = globalThis.PG.i18n, HAN = /[가-힣]/, ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
  const src = new WeakMap(), srcAttr = new WeakMap();
  const skip = (el) => !el || !!el.closest('[translate="no"], script, style, textarea');

  // 처음 보는 한국어면 원문으로 기억하고, 기억한 원문을 지금 말로 바꿔 넣는다. 마지막에 써 넣은 말도 기억해야 영어→일본어처럼 말끼리 바꿀 때 다시 찾는다.
  function fix(get, set, keep, key) {
    let rec = keep.get(key);
    const cur = get();
    if (!rec || (cur !== rec.ko && cur !== rec.last)) {
      if (!HAN.test(cur)) return;
      rec = { ko: cur };
      keep.set(key, rec);
    }
    rec.last = I.t(rec.ko);
    if (rec.last !== cur) set(rec.last);
  }

  function text(n) { if (!skip(n.parentElement)) fix(() => n.data, (v) => { n.data = v; }, src, n); }
  function attr(el, a) {
    if (skip(el) || !el.hasAttribute(a)) return;
    const keep = srcAttr.get(el) || new Map();
    srcAttr.set(el, keep);
    fix(() => el.getAttribute(a), (v) => el.setAttribute(a, v), keep, a);
  }

  function walk(root) {
    if (root.nodeType === 3) return text(root);
    if (root.nodeType !== 1) return;
    ATTRS.forEach((a) => attr(root, a));
    const it = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    for (let n = it.nextNode(); n; n = it.nextNode()) n.nodeType === 3 ? text(n) : ATTRS.forEach((a) => attr(n, a));
  }

  new MutationObserver((ms) => ms.forEach((m) => {
    if (m.type === 'characterData') text(m.target);
    else if (m.type === 'attributes') attr(m.target, m.attributeName);
    else m.addedNodes.forEach(walk);
  })).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });

  I.setLang = function (lang) {
    I.lang = lang;
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang;
    walk(document.documentElement);
  };
}
