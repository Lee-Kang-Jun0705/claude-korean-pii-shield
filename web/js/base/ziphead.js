// ZIP 머리 만들기: 파일 앞머리, 중앙 목록 항목, 끝 기록
'use strict';
{
  const PG = globalThis.PG;

  // 파일 앞머리(30바이트)와 중앙 목록 항목(46바이트)에 함께 들어가는 값들.
  // 시각은 1980-01-01 로 고정해 만든 때가 파일에 남지 않게 한다.
  function common(dv, at, h) {
    dv.setUint16(at, 20, true); dv.setUint16(at + 2, 0x0800, true); dv.setUint16(at + 4, h.stored ? 0 : 8, true);
    dv.setUint16(at + 8, 0x0021, true);
    dv.setUint32(at + 10, h.crc, true); dv.setUint32(at + 14, h.csize, true); dv.setUint32(at + 18, h.usize, true);
    dv.setUint16(at + 22, h.name.length, true);
  }
  function local(h) {
    const b = new Uint8Array(30 + h.name.length);
    const dv = new DataView(b.buffer);
    dv.setUint32(0, 0x04034b50, true);
    common(dv, 4, h);
    b.set(h.name, 30);
    return b;
  }
  function central(h, offset) {
    const b = new Uint8Array(46 + h.name.length);
    const dv = new DataView(b.buffer);
    dv.setUint32(0, 0x02014b50, true); dv.setUint16(4, 20, true);
    common(dv, 6, h);
    dv.setUint32(42, offset, true);
    b.set(h.name, 46);
    return b;
  }
  function end(count, cdSize, cdOffset) {
    const b = new Uint8Array(22);
    const dv = new DataView(b.buffer);
    dv.setUint32(0, 0x06054b50, true); dv.setUint16(8, count, true); dv.setUint16(10, count, true);
    dv.setUint32(12, cdSize, true); dv.setUint32(16, cdOffset, true);
    return b;
  }

  PG.zip.head = { local: local, central: central, end: end };
}
