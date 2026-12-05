// 화면 그리기 도구: 요소 만들기, 단추, 파일 내려받기. 글자는 항상 textContent 로 넣는다(innerHTML 안 씀).
'use strict';
{
  const PG = globalThis.PG;

  // h('div', { class: 'a', text: '글', onclick: fn }, [자식…])
  function h(tag, attrs, kids) {
    const el = document.createElement(tag);
    Object.keys(attrs || {}).forEach((k) => {
      const v = attrs[k];
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else if (v === true) el.setAttribute(k, '');
      else if (v !== false && v != null) el.setAttribute(k, v);
    });
    (kids || []).forEach((c) => { if (c != null && c !== false) el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return el;
  }

  function btn(label, cls, onclick) {
    return h('button', { type: 'button', class: 'btn ' + (cls || ''), text: label, onclick: onclick });
  }

  // 브라우저의 내려받기 폴더로 파일을 저장한다.
  function download(name, bytes, mime) {
    const url = URL.createObjectURL(new Blob([bytes], { type: mime || 'application/octet-stream' }));
    const a = h('a', { href: url, download: name, class: 'hidden' });
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  // 글자 앞뒤를 조금 잘라 보여 줄 때 쓴다.
  function clip(s, n) { return s.length > n ? s.slice(0, n) + '…' : s; }

  // 넣은 문서의 글·이름처럼 번역하면 안 되는 글자
  function raw(s, cls) { return h('span', { translate: 'no', class: cls, text: s }); }

  PG.ui = { h: h, btn: btn, download: download, clip: clip, raw: raw };
}
