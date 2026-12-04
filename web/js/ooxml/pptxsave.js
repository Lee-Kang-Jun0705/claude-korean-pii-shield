// PPT: 고친 문단만 바꿔 원래 형식(pptx)으로 저장. 메모 작성자·문서 정보는 지운다.
'use strict';
{
  const PG = globalThis.PG;
  const ox = PG.ooxml;

  ox.pptxSave = async function (doc, changed) {
    const m = PG.formats.changedMap(changed), warns = [];
    let es = doc.internal.entries;
    doc.internal.slides.forEach((sl, i) => {
      es = ox.set(es, sl.path, ox.rewrite(ox.get(es, sl.path), 'a', 'P' + (i + 1), m));
      if (sl.notes) es = ox.set(es, sl.notes, ox.rewrite(ox.get(es, sl.notes), 'a', 'N' + (i + 1), m));
    });
    const a = ox.blankIn(es, /^ppt\/(commentAuthors|authors)\.xml$/, 'name|initials|userId');
    if (a[1]) warns.push('메모 작성자 이름 ' + a[1] + '곳을 지웠습니다.');
    es = ox.scrubAll(a[0], warns);
    return { bytes: await PG.zip.write(es), ext: doc.ext, mime: PG.MIME[doc.ext] || PG.MIME.pptx, warnings: warns };
  };
}
