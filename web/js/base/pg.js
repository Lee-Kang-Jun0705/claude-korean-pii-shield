// 공용 도구: 오류 만들기, 바이트·글자 바꾸기, 파일 이름 다루기. 불러오면 globalThis.PG 가 생긴다.
'use strict';
{
  const PG = (globalThis.PG = globalThis.PG || {});
  const enc = new TextEncoder();
  const dec = new TextDecoder('utf-8');

  // 사용자에게 그대로 보여 줄 수 있는 오류를 만든다.
  PG.fail = function (msg) { const e = new Error(msg); e.userMessage = msg; return e; };

  function concat(chunks) {
    const out = new Uint8Array(chunks.reduce((s, c) => s + c.length, 0));
    let at = 0;
    chunks.forEach((c) => { out.set(c, at); at += c.length; });
    return out;
  }
  function has(b, sig) {
    if (b.length < sig.length) return false;
    for (let i = 0; i < sig.length; i++) if (b[i] !== sig[i]) return false;
    return true;
  }
  function extOf(name) { const m = /\.([^.\\/]+)$/.exec(name || ''); return m ? m[1].toLowerCase() : ''; }
  // 폴더와 확장자를 뗀 파일 이름
  function stem(name) { return String(name || '').replace(/^.*[\\/]/, '').replace(/\.[^.]+$/, '') || '문서'; }
  // 0 → A, 25 → Z, 26 → AA (엑셀 열 이름, 꼬리표 기호에 함께 쓴다)
  function colName(c) {
    let s = '';
    for (c += 1; c > 0; c = Math.floor((c - 1) / 26)) s = String.fromCharCode(65 + ((c - 1) % 26)) + s;
    return s;
  }

  PG.util = {
    encode: (s) => enc.encode(s), decode: (u8) => dec.decode(u8),
    concat: concat, has: has, extOf: extOf, stem: stem, colName: colName,
  };
  PG.MIME = {
    txt: 'text/plain;charset=utf-8', csv: 'text/csv;charset=utf-8', tsv: 'text/tab-separated-values;charset=utf-8',
    md: 'text/markdown;charset=utf-8', json: 'application/json', pdf: 'application/pdf', hwpx: 'application/hwp+zip',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  };
}
