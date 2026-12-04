// ZIP 읽기: PG.zip.read(바이트) → [{ name, data, stored }] (원래 순서 그대로)
'use strict';
{
  const PG = globalThis.PG;
  const MAX_TOTAL = 600 * 1024 * 1024; // 풀었을 때 600MB 를 넘으면 멈춘다 (압축 폭탄 막기)

  function findEnd(u8, dv) {
    for (let i = u8.length - 22; i >= 0 && i >= u8.length - 22 - 65535; i--) {
      if (dv.getUint32(i, true) === 0x06054b50) return i;
    }
    throw PG.fail('압축 구조를 읽을 수 없는 파일입니다.');
  }
  // 중앙 목록의 한 항목: { name, method, raw(눌린 내용), next(다음 항목 위치) }
  function entryAt(u8, dv, p) {
    if (p + 46 > u8.length || dv.getUint32(p, true) !== 0x02014b50) throw PG.fail('압축 구조가 손상된 파일입니다.');
    if (dv.getUint16(p + 8, true) & 1) throw PG.fail('암호가 걸린 파일은 열 수 없습니다. 암호를 풀고 다시 넣어 주세요.');
    const csize = dv.getUint32(p + 20, true);
    const nlen = dv.getUint16(p + 28, true);
    const loff = dv.getUint32(p + 42, true);
    if (loff + 30 > u8.length || dv.getUint32(loff, true) !== 0x04034b50) throw PG.fail('압축 구조가 손상된 파일입니다.');
    const start = loff + 30 + dv.getUint16(loff + 26, true) + dv.getUint16(loff + 28, true);
    return {
      name: PG.util.decode(u8.subarray(p + 46, p + 46 + nlen)),
      method: dv.getUint16(p + 10, true),
      raw: u8.subarray(start, start + csize),
      next: p + 46 + nlen + dv.getUint16(p + 30, true) + dv.getUint16(p + 32, true),
    };
  }
  PG.zip.read = async function (u8) {
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    const end = findEnd(u8, dv);
    const count = dv.getUint16(end + 10, true);
    let p = dv.getUint32(end + 16, true);
    if (count === 0xffff || p === 0xffffffff) throw PG.fail('너무 큰 파일(ZIP64)은 지원하지 않습니다.');
    const out = [];
    let total = 0;
    for (let n = 0; n < count; n++) {
      const e = entryAt(u8, dv, p);
      p = e.next;
      if (e.method !== 0 && e.method !== 8) throw PG.fail('지원하지 않는 압축 방식(' + e.method + ')입니다.');
      const data = e.method === 0 ? e.raw.slice() : await PG.zip.inflateRaw(e.raw);
      total += data.length;
      if (total > MAX_TOTAL) throw PG.fail('파일이 너무 큽니다. 나눠서 넣어 주세요.');
      out.push({ name: e.name, data: data, stored: e.method === 0 });
    }
    return out;
  };
}
