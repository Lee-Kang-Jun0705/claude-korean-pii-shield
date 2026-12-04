// 이름 찾기: 머리글 칸, 앞 낱말(「성명: 홍길동」), 직함이 붙은 이름, 홀로 있는 성씨+두 글자
'use strict';
{
  const PG = globalThis.PG, C = PG.core, nd = C.nd, np = C.np, nl = C.nl;
  const PREFIX = /(성명|성함|이름|고객명|환자명|신청인|대표자|담당자|작성자|문의자|보호자|고객|담당|대표|환자|학생|직원|사원|강사|교수)(\s*[:：=]\s*|\s+|)([가-힣]+)/g;
  const STRONG = /^(?:성명|성함|이름|고객명|환자명|신청인|대표자)$/;
  const add = (out, s, e, sure, hint) => out.push({ start: s, end: e, kind: 'name', sure: sure, hint: hint });
  const plain = (w) => np.peel(w, 'title') || np.peel(w, 'plain');
  const free = (w) => w.length >= 2 && w.length <= 4 && !nd.stop[w] && !nd.org.test(w);
  // 머리글이 이름 칸이면 칸 안의 한글 낱말이 이름이다(낱말이 하나뿐이면 성씨 검사도 하지 않는다)
  function cell(seg, out, ctx) {
    const row = ctx.label[seg.id], L0 = row || seg.label || '', L = nl.norm(L0);
    if (!nl.end.test(L)) return;
    const W = Array.from(seg.text.matchAll(/[가-힣]+/g)), loose = !row && ctx.free[L0] !== false;
    W.forEach((m) => {
      const p = plain(m[0]);
      if (p) add(out, m.index, m.index + p.n, true, [L]);
      else if (W.length === 1 && loose && free(m[0])) add(out, m.index, m.index + m[0].length, true, [L]);
    });
  }
  function prefix(t, out) {
    for (const m of t.matchAll(PREFIX)) {
      const w = m[3], at = m.index + m[0].length - w.length, p = plain(w);
      if (p) add(out, at, at + p.n, true, [m[1]]);
      else if (STRONG.test(m[1]) && /[:：=]/.test(m[2]) && free(w)) add(out, at, at + w.length, true, [m[1]]);
    }
  }
  const dong = (t, pv, s, n) => t[s + n - 1] === '동' && !!pv && /[시군구도]$/.test(pv[0]) && pv.index + pv[0].length + 1 === s;
  function generic(t, out) {
    const W = Array.from(t.matchAll(/[가-힣]+/g));
    W.forEach((m, i) => {
      const w = m[0], s = m.index, nx = W[i + 1];
      const spaced = nx && nx.index === s + w.length + 1 && t[s + w.length] === ' ';
      let p = np.peel(w, 'title');
      if (p) return add(out, s, s + p.n, true, [p.rest]);
      if ((p = np.rank(w))) return add(out, s, s + 1, false, [p.rest]);
      if (spaced && np.isRank(nx[0]) && w.length === 1 && nd.alone.indexOf(w) >= 0) return add(out, s, s + 1, false, [nx[0]]);
      if (spaced && np.isTitle(nx[0]) && (p = np.peel(w, 'spaced')) && p.rest === '') return add(out, s, s + p.n, true, [nx[0]]);
      if ((p = np.peel(w, 'alone')) && !dong(t, W[i - 1], s, p.n)) add(out, s, s + p.n, false, []);
    });
  }
  C.nameHits = function (seg, ctx) {
    const out = [];
    cell(seg, out, ctx || C.nameCtx([seg]));
    prefix(seg.text, out);
    generic(seg.text, out);
    return out;
  };
}
