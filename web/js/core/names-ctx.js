// 이름 칸 판별 준비: 세로 머리글 표(「항목 | 값」)의 값 칸, 머리글 열 아래가 이름 열인지
'use strict';
{
  const C = globalThis.PG.core, np = C.np;
  const END = /(?:성명|이름|성함|담당자|담당|고객명?|대표자?|신청인|신청자|작성자|환자명?|학생명?|직원명?|사원명?|보호자|문의자|강사명?|교수|의뢰인|구매자|주문자|회원명?|수강생|지원자|응시자|원장|선생님?)$/;
  const norm = (s) => String(s).replace(/\([^)]*\)|[\s*:]/g, '');
  C.nl = { end: END, norm: norm };

  // label[id] = 그 칸 바로 앞 칸이 이름 머리글이면 그 글자(세로 머리글 표는 첫 행이 머리글이 아니다)
  // free[머리글] = false 면 그 열 아래가 성씨 있는 이름 하나 없는 항목 이름 줄이라 성씨 없는 낱말을 이름으로 보지 않는다
  C.nameCtx = function (segments) {
    const ctx = { label: {}, free: {}, prev: {} }, last = {}, cnt = {}, named = {};
    segments.forEach((seg) => {
      const g = seg.group, p = g == null ? '' : last[g];
      if (p && norm(p).length <= 8 && END.test(norm(p)) && !END.test(norm(seg.label || ''))) ctx.label[seg.id] = p;
      if (p && p.length <= 12 && !/\d/.test(p)) ctx.prev[seg.id] = p;
      if (g != null) last[g] = seg.text;
    });
    segments.forEach((seg) => {
      const L = seg.label || '', w = (/[가-힣]+/.exec(seg.text) || [''])[0];
      if (ctx.label[seg.id] || !END.test(norm(L))) return;
      cnt[L] = (cnt[L] || 0) + 1;
      if (w && (np.peel(w, 'title') || np.peel(w, 'plain'))) named[L] = true;
    });
    Object.keys(cnt).forEach((L) => { ctx.free[L] = cnt[L] < 3 || !!named[L]; });
    return ctx;
  };
}
