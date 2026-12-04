// PDF 쓰기: 쪽마다 JPEG 그림 하나만 든 PDF 를 직접 만든다. 글자·문서 정보·숨은 층은 넣지 않는다.
'use strict';
{
  const PG = globalThis.PG;
  PG.pdf = PG.pdf || {};
  const enc = PG.util.encode;
  const n2 = (v) => (Math.round(v * 100) / 100).toString();

  // pages: [{ w, h (점 단위 쪽 크기), pw, ph (그림 픽셀 크기), jpeg (바이트) }] → PDF 바이트
  PG.pdf.write = function (pages) {
    const chunks = [new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, 0x0a, 0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a])];
    const offs = [];
    let len = chunks[0].length;
    const put = (u8) => { chunks.push(u8); len += u8.length; };
    const obj = (n, dict, data) => {
      offs[n] = len;
      if (!data) return put(enc(n + ' 0 obj\n' + dict + '\nendobj\n'));
      put(enc(n + ' 0 obj\n<<' + dict + ' /Length ' + data.length + '>>\nstream\n'));
      put(data);
      put(enc('\nendstream\nendobj\n'));
    };
    const kids = pages.map((_, i) => (3 + i * 3) + ' 0 R').join(' ');
    obj(1, '<</Type /Catalog /Pages 2 0 R>>');
    obj(2, '<</Type /Pages /Kids [' + kids + '] /Count ' + pages.length + '>>');
    pages.forEach((p, i) => {
      const b = 3 + i * 3;
      const res = '<</XObject <</Im0 ' + (b + 2) + ' 0 R>>>>';
      obj(b, '<</Type /Page /Parent 2 0 R /MediaBox [0 0 ' + n2(p.w) + ' ' + n2(p.h) + '] /Resources ' + res + ' /Contents ' + (b + 1) + ' 0 R>>');
      obj(b + 1, '', enc('q ' + n2(p.w) + ' 0 0 ' + n2(p.h) + ' 0 0 cm /Im0 Do Q'));
      const img = '/Type /XObject /Subtype /Image /Width ' + p.pw + ' /Height ' + p.ph;
      obj(b + 2, img + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode', p.jpeg);
    });
    const size = offs.length;
    let xref = 'xref\n0 ' + size + '\n0000000000 65535 f \n';
    for (let i = 1; i < size; i++) xref += String(offs[i]).padStart(10, '0') + ' 00000 n \n';
    put(enc(xref + 'trailer\n<</Size ' + size + ' /Root 1 0 R>>\nstartxref\n' + len + '\n%%EOF\n'));
    return PG.util.concat(chunks);
  };
}
