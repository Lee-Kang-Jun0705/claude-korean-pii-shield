// 엑셀 공유 문자열(sharedStrings.xml): 항목 글자 읽기, 안 쓰는 항목 비우기
'use strict';
{
  const PG = globalThis.PG;
  const ox = (PG.ooxml = PG.ooxml || {});
  const SI = /<si\b[^>]*?(?:\/>|>[\s\S]*?<\/si>)/g;

  // <t> 글자를 이어 붙인다 (한글 읽는 법 rPh 는 뺀다)
  ox.tText = function (xml) {
    let s = '';
    xml.replace(/<rPh\b[\s\S]*?<\/rPh>/g, '').replace(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g, (a, t) => { s += PG.xml.unesc(t); return a; });
    return s;
  };
  // → [{ text }] (번호 = 순서)
  ox.sst = function (xml) {
    const out = [];
    (xml || '').replace(SI, (a) => { out.push({ text: ox.tText(a) }); return a; });
    return out;
  };
  // used = 아직 어느 칸이 쓰는 항목 번호 집합. 안 쓰는 항목은 순번을 지킨 채 글자만 비우고, 개수(count)를 맞춘다.
  ox.sstClean = function (xml, used, refs) {
    let i = 0;
    const out = xml.replace(SI, (a) => (used.has(i++) ? a : '<si><t></t></si>'));
    return out.replace(/(<sst\b[^>]*?\scount=")\d+/, (a, h) => h + refs);
  };
}
