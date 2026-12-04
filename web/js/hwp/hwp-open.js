// 옛 한글(HWP, 5.0 이진 파일) 열기: 읽기만 한다. 같은 형식으로는 저장하지 못하고 HWPX 등으로 내보낸다.
'use strict';
{
  const PG = globalThis.PG;
  const hwp = (PG.hwp = PG.hwp || {});
  const WARN = '옛 한글(HWP) 파일은 같은 형식으로 저장할 수 없어 HWPX 등 다른 형식으로 저장합니다';
  const IMG = /^BinData\/.*\.(png|jpe?g|gif|bmp|tiff?|wmf|emf|svg|webp)$/i;
  const num = (n) => parseInt(/(\d+)$/.exec(n)[1], 10);

  async function section(c, name, packed) {
    const raw = c.read(name);
    if (!packed) return raw;
    try { return await PG.zip.inflateRaw(raw); } catch (e) { throw hwp.bad(); }
  }
  async function open(name, bytes) {
    const c = hwp.cfb(bytes), info = hwp.fileCheck(c), segments = [];
    const names = c.names.filter((n) => /^BodyText\/Section\d+$/.test(n)).sort((a, b) => num(a) - num(b));
    if (!names.length) throw PG.fail('옛 한글(hwp) 문서의 본문을 찾을 수 없습니다. 한글 프로그램에서 다시 저장해 넣어 주세요.');
    for (const n of names) {
      hwp.paras(await section(c, n, info.compressed)).forEach((text) => {
        segments.push({ id: 'P' + segments.length, text: text, where: segments.length + 1 + '번째 문단' });
      });
    }
    const pics = c.names.filter((n) => IMG.test(n)).length;
    const warnings = [WARN].concat(pics ? ['그림 ' + pics + '개는 검사하지 못했습니다.'] : []);
    return { format: 'hwp', name: name, ext: 'hwpx', segments: segments, warnings: warnings, canSaveSame: false, internal: {} };
  }

  PG.formats.register({ id: 'hwp', open: open });
}
