// 이름 찾기 도구: 한글 낱말을 「이름 + 직함·조사」로 쪼갠다
'use strict';
{
  const PG = globalThis.PG, nd = PG.core.nd;
  const TITLE_END = new RegExp('^(?:' + nd.titles + ')(?:님)?(?:' + nd.parts + ')?$');   // 「고객님이」
  const RANK_END = new RegExp('^(?:' + nd.ranks + ')(?:님)?(?:' + nd.parts + ')?$');
  const PART_END = new RegExp('^(?:' + nd.parts + ')$');
  const PLACE = /[시군구읍면리로길역교점]$/;   // 동은 「홍길동」도 있어 앞뒤 낱말로 따로 가른다(names-find)
  const VERBY = /^(?:이다|이고|이며|인데|이라|이야|야|아|여)$/;   // 이름 뒤가 아니라 서술어 끝
  const surLen = (w) => (nd.sur2.indexOf(w.slice(0, 2)) >= 0 ? 2 : (nd.sur1.indexOf(w[0]) >= 0 ? 1 : 0));
  const givenOk = (g) => g.length > 0 && Array.from(g).every((c) => nd.given.indexOf(c) >= 0);

  // mode: title = 이름 바로 뒤에 직함, plain = 이름만(조사 허용), spaced = plain 이되 이름 글자만, alone = 홀로 있는 이름(3글자)
  function peel(w, mode) {
    const s = surLen(w);
    if (!s) return null;
    for (const n of [3, 2, 4]) {
      if (n <= s || n > w.length) continue;
      const name = w.slice(0, n), rest = w.slice(n), g = name.slice(s);
      if (nd.stop[name] || nd.org.test(name) || (n === 2 && !givenOk(g))) continue;   // 「지원팀」= 조직 이름
      if (mode === 'spaced' && !givenOk(g) && /[은는을를의에도만과와로이가]$/.test(name)) continue;   // 「문의는」처럼 조사로 끝나는 낱말
      if (/[은는이가을를의에도만과와로한된할]$/.test(name) && nd.stop[name.slice(0, -1)]) continue;   // 「안건은」「주문한」= 흔한 낱말 + 조사·활용
      if (mode === 'alone' && (VERBY.test(rest) || name.endsWith('다'))) continue;
      if (mode === 'alone' && (n === 2 || (s === 1 && n === 4) || !givenOk(g) || PLACE.test(name))) continue;
      if (mode === 'title' ? TITLE_END.test(rest) : (rest === '' || PART_END.test(rest))) return { name: name, n: n, rest: rest };
    }
    return null;
  }
  // 「김대리」처럼 성씨 한 글자 + 직급
  function rank(w) {
    const ok = nd.alone.indexOf(w[0]) >= 0 || w[0] === '이';
    return ok && w.length > 1 && RANK_END.test(w.slice(1)) ? { name: w[0], n: 1, rest: w.slice(1) } : null;
  }
  // 이름 뒤에 이어지는 한글이 조사나 직함뿐인가
  function fits(t, s, e) {
    if (/[가-힣]/.test(t[s - 1] || '')) return false;
    const rest = /^[가-힣]*/.exec(t.slice(e))[0];
    return rest === '' || PART_END.test(rest) || TITLE_END.test(rest);
  }
  PG.core.np = { peel: peel, rank: rank, fits: fits, isTitle: (w) => TITLE_END.test(w), isRank: (w) => RANK_END.test(w) };
}
