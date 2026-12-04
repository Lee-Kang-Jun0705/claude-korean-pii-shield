// 꾸러미(zip) 다루기: 항목 읽기·바꾸기, 관계 파일에서 대상 찾기, 검사하지 못하는 것 알리기
'use strict';
{
  const PG = globalThis.PG;
  const ox = (PG.ooxml = PG.ooxml || {});

  ox.get = (entries, name) => { const e = entries.find((x) => x.name === name); return e ? PG.util.decode(e.data) : null; };
  // 글자가 달라졌을 때만 그 항목을 새로 만든다 (원래 entries 는 건드리지 않는다)
  ox.set = function (entries, name, text) {
    if (ox.get(entries, name) === text) return entries;
    return entries.map((e) => (e.name === name ? { name: e.name, data: PG.util.encode(text), stored: e.stored } : e));
  };
  const num = (s) => +(/(\d+)\.xml$/.exec(s) || [0, 0])[1];
  ox.names = (entries, re) => entries.filter((e) => re.test(e.name)).map((e) => e.name).sort((a, b) => num(a) - num(b));
  ox.attr = function (tag, name) { const m = new RegExp('\\s' + name + '="([^"]*)"').exec(tag); return m ? m[1] : null; };

  ox.resolve = function (part, target) {
    if (target[0] === '/') return target.slice(1);
    const out = part.split('/').slice(0, -1);
    target.split('/').forEach((s) => { if (s === '..') out.pop(); else if (s !== '.') out.push(s); });
    return out.join('/');
  };
  // part 의 관계 파일에서 Type 이 typeRe 인 것: [{ id, path }]
  ox.rels = function (entries, part, typeRe) {
    const i = part.lastIndexOf('/');
    const xml = ox.get(entries, part.slice(0, i + 1) + '_rels/' + part.slice(i + 1) + '.rels') || '';
    return (xml.match(/<Relationship\b[^>]*>/g) || []).filter((t) => typeRe.test(ox.attr(t, 'Type') || ''))
      .map((t) => ({ id: ox.attr(t, 'Id'), path: ox.resolve(part, PG.xml.unesc(ox.attr(t, 'Target') || '')) }));
  };

  // 열 때 보여 줄 알림: 그림 개수, 그리고 검사하지 못하는 부분 [[이름 패턴, '… N개 …', (글자)=>참거짓(선택)], …]
  ox.notes = function (entries, extra) {
    const out = [], pics = ox.names(entries, /^(word|xl|ppt)\/media\/./).length;
    if (pics) out.push('그림 ' + pics + '개는 검사하지 못했습니다.');
    (extra || []).forEach((x) => {
      const n = ox.names(entries, x[0]).filter((nm) => !x[2] || x[2](ox.get(entries, nm))).length;
      if (n) out.push(x[1].replace('N', n));
    });
    return out;
  };
}
