// 압축(ZIP) 기본 도구: 검사값(CRC-32)과 풀기·누르기. 브라우저와 Node 20+ 에 들어 있는 기능만 쓴다.
'use strict';
{
  const PG = globalThis.PG;

  function makeTable() {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c >>> 0;
    }
    return t;
  }
  const TABLE = makeTable();

  function crc32(u8) {
    let c = 0xffffffff;
    for (let i = 0; i < u8.length; i++) c = TABLE[(c ^ u8[i]) & 255] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }
  async function through(u8, stream) {
    const out = new Blob([u8]).stream().pipeThrough(stream);
    return new Uint8Array(await new Response(out).arrayBuffer());
  }
  // 머리 없는 deflate (ZIP 항목, 옛 한글 HWP 의 구역이 이 방식이다)
  function inflateRaw(u8) { return through(u8, new DecompressionStream('deflate-raw')); }
  function deflateRaw(u8) { return through(u8, new CompressionStream('deflate-raw')); }
  // zlib 머리가 붙은 deflate (PDF 가 이 방식이다)
  function inflate(u8) { return through(u8, new DecompressionStream('deflate')); }
  function deflate(u8) { return through(u8, new CompressionStream('deflate')); }

  PG.zip = {
    crc32: crc32, inflateRaw: inflateRaw, deflateRaw: deflateRaw, inflate: inflate, deflate: deflate,
    concat: PG.util.concat, encode: PG.util.encode, decode: PG.util.decode,
  };
}
