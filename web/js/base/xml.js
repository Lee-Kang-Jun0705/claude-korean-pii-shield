// XML 글자 바꾸기: 워드·엑셀·PPT·한글(HWPX) 이 함께 쓴다.
'use strict';
{
  const PG = globalThis.PG;
  const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

  // 글자를 XML 안에 넣을 수 있게 바꾼다. XML 에 넣을 수 없는 제어 문자는 뺀다.
  function esc(s) {
    return String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  // XML 안의 글자를 원래 글자로 되돌린다.
  function unesc(s) {
    return String(s).replace(/&(#x[0-9a-fA-F]+|#[0-9]+|[a-z]+);/g, function (all, body) {
      if (body[0] !== '#') return Object.prototype.hasOwnProperty.call(NAMED, body) ? NAMED[body] : all;
      const code = body[1] === 'x' ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : all;
    });
  }

  PG.xml = { esc: esc, unesc: unesc };
}
