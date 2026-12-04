// 번호 찾기 규칙(1): 주민등록번호·외국인등록번호, 운전면허번호, 여권번호, 카드번호
'use strict';
{
  const PG = globalThis.PG, U = PG.core.u;
  const R = (PG.core.rules = PG.core.rules || []);
  const YEAR = new Date().getFullYear();

  // 앞 6자리가 실제 날짜이고 뒷자리 첫 숫자가 1~8 이어야 한다. 1~4 주민, 5~8 외국인. 줄표가 없으면 문맥 낱말이 있을 때만 확실로 본다.
  R.push({ kind: 'rrn', re: /(\d{2})(\d{2})(\d{2})(\s?-\s?)?([1-8])\d{6}/g, edge: 'digit', test: (m, c) => {
    const g = +m[5], y = (g === 1 || g === 2 || g === 5 || g === 6 ? 1900 : 2000) + (+m[1]);
    if (y > YEAR || !U.isDate(y, +m[2], +m[3])) return false;
    return { kind: g <= 4 ? 'rrn' : 'frn', sure: !!m[4] || c.has(/주민|등록|외국인|신분|rrn|ssn/i) };
  } });

  // 운전면허 12-34-567890-12. 줄표 없는 12자리는 「면허」 낱말이 가까이 있을 때만.
  R.push({ kind: 'driver', re: /\d{2}-\d{2}-\d{6}-\d{2}|\d{12}/g, edge: 'digit', test: (m, c) => {
    return m[0].length === 12 ? c.has(/면허/) && { sure: true } : { sure: true };
  } });

  // 여권: 한 글자 + 숫자 8자리(M·S·R·O·D), 또는 새 여권 M123A4567. 「여권」 낱말이 없으면 앞의 것만, 확실하지 않음으로.
  R.push({ kind: 'passport', re: /[A-Z]\d{8}|[A-Z]\d{3}[A-Z]\d{4}/g, edge: 'alnum', test: (m, c) => {
    const near = c.has(/여권|passport/i);
    return near || /^[MSROD]\d{8}$/.test(m[0]) ? { sure: near } : false;
  } });

  // 카드: 4자리씩 4묶음(줄표·빈칸·붙여 씀)이고 룬 검사를 통과해야 한다.
  R.push({ kind: 'card', re: /\d{4}([- ]?)\d{4}\1\d{4}\1\d{4}/g, edge: 'digit', test: (m) => {
    return U.luhn(m[0].replace(/\D/g, '')) && { sure: true };
  } });
}
