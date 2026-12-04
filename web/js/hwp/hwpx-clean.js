// HWPX 정리 (1): 작성자·날짜 정보, 미리보기 그림·글자, 변경 기록처럼 본문 밖에 남는 것을 지운다. 지운 것은 알림으로 돌려준다.
'use strict';
{
  const PG = globalThis.PG;
  const hwp = (PG.hwp = PG.hwp || {});
  const META = /^(creator|lastsaveby|CreatedDate|ModifiedDate|date|subject|description|keyword)$/;
  const txt = (f) => PG.util.decode(f.data);

  // content.hpf 의 제목·작성자·마지막 저장한 사람·날짜 칸을 비운다 → { xml, hit(비운 칸이 있었는지) }
  function cleanMeta(xml) {
    let hit = false;
    const out = xml.replace(/<opf:meta\b([^>]*?)(?:\/>|>([\s\S]*?)<\/opf:meta>)/g, (all, attrs, body) => {
      const name = hwp.attr(attrs, 'name');
      if (!META.test(name)) return all;
      hit = hit || !!(body && body.trim());
      return '<opf:meta name="' + name + '" content="text"/>';
    });
    const title = (all, b) => { hit = hit || !!b.trim(); return '<opf:title/>'; };
    return { xml: out.replace(/<opf:title>([\s\S]*?)<\/opf:title>/, title), hit: hit };
  }
  // header.xml 의 변경 추적 작성자 이름을 비운다
  function authors(f) {
    let hit = false;
    const blank = () => { hit = true; return ' name=""'; };
    const s = txt(f).replace(/<hh:trackChangeAuthor\b[^>]*>/g, (t) => t.replace(/\sname="[^"]+"/, blank));
    if (hit) f.data = PG.util.encode(s);
    return hit;
  }
  // 미리보기 글자는 고친 글자(finals)로 다시 만든다 (한 쪽 분량만)
  hwp.preview = (finals) => PG.util.toLines(finals).join('\r\n').slice(0, 1000);
  hwp.clean = function (files, finals) {
    const warn = [];
    let meta = files.filter((f) => /(^|\/)header\.xml$/i.test(f.name)).map(authors).some(Boolean);
    files.filter((f) => /\.hpf$/i.test(f.name)).forEach((f) => {
      const r = cleanMeta(txt(f));
      meta = meta || r.hit;
      if (r.xml !== txt(f)) f.data = PG.util.encode(r.xml);
    });
    if (meta) warn.push('작성자·마지막 저장한 사람·날짜 같은 문서 정보를 지웠습니다.');
    if (hwp.drop(files, /^Preview\/PrvImage\./i)) warn.push('미리보기 그림(첫 쪽 그림)에는 원래 글자가 보일 수 있어 파일에서 뺐습니다.');
    if (hwp.drop(files, /^Contents\/(history|versionlog)/i)) warn.push('문서의 변경 기록을 지웠습니다.');
    const pv = files.find((f) => f.name === 'Preview/PrvText.txt');
    if (pv) { pv.data = PG.util.encode(hwp.preview(finals)); warn.push('미리보기 글자를 고친 글자로 다시 만들었습니다.'); }
    return warn;
  };
}
