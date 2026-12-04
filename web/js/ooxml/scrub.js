// 저장할 때 지우는 것 2: 문서 정보(작성자·회사), 미리보기 그림, 메일·전화 링크 주소
'use strict';
{
  const PG = globalThis.PG;
  const ox = PG.ooxml;
  const INFO = { 'docProps/core.xml': ['dc:creator', 'cp:lastModifiedBy'], 'docProps/app.xml': ['Company', 'Manager'] };

  function info(es, warns) {
    let n = 0;
    Object.keys(INFO).forEach((name) => {
      const x = ox.get(es, name);
      if (x == null) return;
      const r = ox.blankTags(x, INFO[name]);
      n += r[1];
      es = ox.set(es, name, r[0]);
    });
    if (n) warns.push('문서 정보(작성자·마지막 저장한 사람·회사·관리자) ' + n + '곳을 지웠습니다.');
    return es;
  }
  function thumb(es, warns) {
    const gone = es.filter((e) => /^docProps\/thumbnail\./i.test(e.name));
    if (!gone.length) return es;
    warns.push('문서 미리보기 그림을 없앴습니다.');
    const rest = es.filter((e) => gone.indexOf(e) < 0);
    return ox.set(rest, '_rels/.rels', (ox.get(rest, '_rels/.rels') || '').replace(/<Relationship\b[^>]*thumbnail[^>]*>/gi, ''));
  }
  // 관계 파일(_rels)의 메일·전화(·내 컴퓨터 파일 경로) 주소는 개인정보가 담기므로 비운다
  function links(es, warns) {
    let n = 0;
    ox.names(es, /\.rels$/).forEach((name) => {
      const x = ox.get(es, name).replace(/(Target="(?:mailto|tel|file):)[^"]+"/gi, (a, k) => { n++; return k + '"'; });
      es = ox.set(es, name, x);
    });
    if (n) warns.push('메일·전화 링크 주소 ' + n + '개를 비웠습니다.');
    return es;
  }
  ox.scrubAll = (entries, warns) => links(thumb(info(entries, warns), warns), warns);
}
