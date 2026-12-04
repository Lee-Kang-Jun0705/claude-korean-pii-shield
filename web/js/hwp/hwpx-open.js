// HWPX 열기: ZIP 안의 본문(section*.xml)과 바탕쪽을 훑어 문단마다 한 조각으로 만든다. (약속은 CONTRACT.md §3)
'use strict';
{
  const PG = globalThis.PG;
  const hwp = (PG.hwp = PG.hwp || {});
  const IMG = /\.(png|jpe?g|gif|bmp|tiff?|wmf|emf|svg|webp)$/i;

  const order = (e) => parseInt(/(\d+)\.xml$/i.exec(e.name)[1], 10);
  // 본문 구역 → 바탕쪽 순서로, 읽을 파일마다 { name, xml, paras, pics, tbls }
  function partsOf(entries) {
    const pick = (re, base) => {
      return entries.filter((e) => re.test(e.name)).sort((a, b) => order(a) - order(b)).map((e) => ({ e: e, base: base }));
    };
    const list = pick(/^Contents\/section\d+\.xml$/i, 'body').concat(pick(/^Contents\/masterpage\d+\.xml$/i, 'master'));
    return list.map((x) => {
      const xml = PG.util.decode(x.e.data);
      return Object.assign({ name: x.e.name, xml: xml }, hwp.walk(xml, x.base));
    });
  }
  function guard(entries) {
    const man = entries.find((e) => e.name === 'META-INF/manifest.xml');
    if (man && /encryption-data/i.test(PG.util.decode(man.data))) {
      throw PG.fail('암호가 걸린 한글 문서는 열 수 없습니다. 한글 프로그램에서 암호를 풀고 다시 저장해 넣어 주세요.');
    }
    if (!entries.some((e) => /^Contents\/section\d+\.xml$/i.test(e.name))) {
      throw PG.fail('한글(hwpx) 문서의 본문을 찾을 수 없습니다. 한글 프로그램에서 저장한 .hwpx 파일인지 확인해 주세요.');
    }
  }

  async function open(name, bytes) {
    const entries = await PG.zip.read(bytes);
    guard(entries);
    const parts = partsOf(entries), seg = hwp.segments(parts);
    const pics = parts.reduce((s, p) => s + p.pics, 0) || entries.filter((e) => /^BinData\//i.test(e.name) && IMG.test(e.name)).length;
    return {
      format: 'hwpx', name: name, ext: 'hwpx', segments: seg.segments, canSaveSame: true,
      warnings: pics ? ['그림 ' + pics + '개는 검사하지 못했습니다.'] : [],
      internal: { entries: entries, parts: parts.map((p) => ({ name: p.name, xml: p.xml })), targets: seg.targets },
    };
  }

  PG.formats.register({ id: 'hwpx', open: open, saveSame: hwp.saveSame });
}
