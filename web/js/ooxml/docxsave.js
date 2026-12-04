// 워드: 고친 문단만 바꿔 원래 형식(docx)으로 저장. 변경 기록·작성자·문서 정보는 지운다.
'use strict';
{
  const PG = globalThis.PG;
  const ox = PG.ooxml;

  ox.docxSave = async function (doc, changed) {
    const m = PG.formats.changedMap(changed), warns = [];
    let es = doc.internal.entries, del = 0;
    doc.internal.parts.forEach((p) => {
      const c = ox.dropTracked(ox.get(es, p.name));
      del += c.count;
      es = ox.set(es, p.name, ox.rewrite(c.xml, 'w', p.key, m));
    });
    if (del) warns.push('변경 기록에 남아 있던 지운 글자 ' + del + '곳을 없앴습니다.');
    const a = ox.blankIn(es, /^word\/.+\.xml$/, 'w:author|w:initials|w15:author|w15:userId');
    if (a[1]) warns.push('메모·변경 기록 작성자 이름 ' + a[1] + '곳을 지웠습니다.');
    es = ox.scrubAll(a[0], warns);
    return { bytes: await PG.zip.write(es), ext: doc.ext, mime: PG.MIME[doc.ext] || PG.MIME.docx, warnings: warns };
  };
}
