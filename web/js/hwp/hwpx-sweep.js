// HWPX 고쳐 쓰기 (2): 본문 글자 밖(링크 주소·누름틀 안내문·속성값)에 남은 원래 글자도 바꾼 글자로 바꾼다.
'use strict';
{
  const PG = globalThis.PG;
  const hwp = (PG.hwp = PG.hwp || {});

  // [원래 글자, 바꾼 글자] 목록. 2글자 미만은 다른 글자와 헷갈리므로 뺀다.
  hwp.pairs = function (orig, ch) {
    if (!hwp.consistent(orig, ch)) return [];
    return ch.edits.map((e) => [orig.slice(e.start, e.end), e.text]).filter((p) => p[0].length >= 2 && p[0] !== p[1]);
  };
  // 같은 글자를 XML 에 쓰는 모양들: 그대로, XML 글자 바꿈, 주소창 글자 바꿈
  function forms(a, b) {
    return [[a, b], [PG.xml.esc(a), PG.xml.esc(b)], [encodeURIComponent(a), encodeURIComponent(b)]];
  }
  function swap(s, pairs) {
    let out = s;
    pairs.forEach((p) => forms(p[0], p[1]).forEach((f) => { if (f[0]) out = out.split(f[0]).join(f[1]); }));
    return out;
  }

  // 태그의 속성값과 hp:t 밖의 글자만 바꾼다 (hp:t 안은 조각마다 이미 고쳤다)
  hwp.scrub = function (xml, pairs) {
    if (!pairs.length) return xml;
    let inT = false;
    return xml.replace(/<[^>]*>|[^<]+/g, (tok) => {
      if (tok[0] !== '<') return inT ? tok : swap(tok, pairs);
      if (/^<hp:t[\s>]/.test(tok) && !/\/>$/.test(tok)) inT = true;
      else if (tok === '</hp:t>') inT = false;
      return tok.replace(/"[^"]*"/g, (v) => swap(v, pairs));
    });
  };
}
