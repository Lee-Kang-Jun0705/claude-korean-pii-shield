// 글 파일의 글자 방식 풀기·만들기: BOM → UTF-8(엄격) → EUC-KR(옛 윈도우 메모장) 순서로 본다.
'use strict';
{
  const PG = globalThis.PG;
  const has = PG.util.has;

  function tryDecode(label, bytes) {
    try { return new TextDecoder(label, { fatal: true }).decode(bytes); } catch (e) { return null; }
  }

  // → { text, encoding, bom }
  PG.util.decodeText = function (b) {
    if (has(b, [0xef, 0xbb, 0xbf])) return { text: PG.util.decode(b.subarray(3)), encoding: 'utf-8', bom: true };
    if (has(b, [0xff, 0xfe])) return { text: new TextDecoder('utf-16le').decode(b.subarray(2)), encoding: 'utf-16le', bom: true };
    if (has(b, [0xfe, 0xff])) return { text: new TextDecoder('utf-16be').decode(b.subarray(2)), encoding: 'utf-16be', bom: true };
    const utf8 = tryDecode('utf-8', b);
    if (utf8 !== null) return { text: utf8, encoding: 'utf-8', bom: false };
    const euckr = tryDecode('euc-kr', b);
    if (euckr !== null) return { text: euckr, encoding: 'euc-kr', bom: false };
    return { text: PG.util.decode(b), encoding: 'utf-8', bom: false };
  };

  // 항상 UTF-8 로 만든다. bom 이 참이면 앞에 BOM 을 붙인다 (엑셀이 한글 CSV 를 바로 읽게 하려면 필요하다).
  PG.util.encodeText = function (text, bom) {
    const body = PG.util.encode(text);
    return bom ? PG.util.concat([new Uint8Array([0xef, 0xbb, 0xbf]), body]) : body;
  };
}
