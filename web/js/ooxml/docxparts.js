// 워드 문서에서 글이 들어 있는 부품(본문·머리글·바닥글·각주·미주·메모) 찾기
'use strict';
{
  const PG = globalThis.PG;
  const ox = PG.ooxml;
  const KINDS = [
    [/^word\/document\.xml$/, '본문', 'b'], [/^word\/header\d*\.xml$/, '머리글', 'h'], [/^word\/footer\d*\.xml$/, '바닥글', 'f'],
    [/^word\/footnotes\.xml$/, '각주', 'n'], [/^word\/endnotes\.xml$/, '미주', 'e'], [/^word\/comments\.xml$/, '메모', 'c'],
  ];

  // → [{ name: 'word/header1.xml', key: 'h0', label: '머리글' }] (같은 종류가 여럿이면 label 에 (번호))
  ox.docxParts = function (entries) {
    const parts = [];
    KINDS.forEach((k) => {
      const ns = ox.names(entries, k[0]);
      ns.forEach((name, i) => parts.push({ name: name, key: k[2] + i, label: k[1] + (ns.length > 1 ? '(' + (i + 1) + ')' : '') }));
    });
    return parts;
  };
}
