// 저장할 때 지우는 것 1: 태그 안 글자·속성 값 비우기, 변경 기록의 지운 글자 없애기
'use strict';
{
  const PG = globalThis.PG;
  const ox = PG.ooxml;

  // <태그>내용</태그> 의 내용을 비운다 → [새 XML, 비운 개수]
  ox.blankTags = function (xml, tags) {
    let n = 0;
    tags.forEach((t) => {
      xml = xml.replace(new RegExp('<' + t + '(\\s[^>]*)?>([^<]+)</' + t + '>', 'g'), (a, at) => { n++; return '<' + t + (at || '') + '></' + t + '>'; });
    });
    return [xml, n];
  };
  // 이름="값" 의 값을 비운다. names 는 'a|b' 꼴 → [새 XML, 비운 개수]
  ox.blankAttrs = function (xml, names) {
    let n = 0;
    const out = xml.replace(new RegExp('(\\s(?:' + names + '))="[^"]+"', 'g'), (a, k) => { n++; return k + '=""'; });
    return [out, n];
  };
  // 이름이 re 에 맞는 모든 항목에 blankAttrs 를 적용 → [새 항목들, 비운 개수]
  ox.blankIn = function (es, re, names) {
    let n = 0;
    ox.names(es, re).forEach((name) => {
      const r = ox.blankAttrs(ox.get(es, name), names);
      n += r[1];
      es = ox.set(es, name, r[0]);
    });
    return [es, n];
  };
  // 변경 기록의 지운 글자(w:del, w:moveFrom)를 통째로 없앤다 → { xml, count }
  ox.dropTracked = function (xml) {
    let n = 0;
    const out = xml.replace(/<w:(del|moveFrom)(?:\s[^>]*[^\/>])?>[\s\S]*?<\/w:\1>/g, () => { n++; return ''; });
    return { xml: out, count: n };
  };
}
