// ZIP 쓰기: PG.zip.write([{ name, data, stored? }]) → 바이트
'use strict';
{
  const PG = globalThis.PG;

  PG.zip.write = async function (entries) {
    const head = PG.zip.head;
    const parts = [], central = [];
    let offset = 0;
    for (const e of entries) {
      const data = e.data || new Uint8Array(0);
      const stored = !!e.stored || /\/$/.test(e.name) || data.length === 0;
      const body = stored ? data : await PG.zip.deflateRaw(data);
      const h = { name: PG.util.encode(e.name), stored: stored, crc: PG.zip.crc32(data), csize: body.length, usize: data.length };
      const lh = head.local(h);
      parts.push(lh, body);
      central.push(head.central(h, offset));
      offset += lh.length + body.length;
    }
    const cd = PG.util.concat(central);
    return PG.util.concat(parts.concat([cd, head.end(entries.length, cd.length, offset)]));
  };
}
