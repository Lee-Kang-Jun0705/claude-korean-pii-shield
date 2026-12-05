// 다른 나라 전화번호: + 나라 번호로 시작하는 번호(+82 는 한국 규칙이 잡는다)와 미국·일본·중국 안에서 쓰는 모양.
// 안에서 쓰는 모양은 그 나라를 골랐을 때만 잡는다(only).
'use strict';
{
  const R = (globalThis.PG.core.rules = globalThis.PG.core.rules || []);
  const count = (s) => s.replace(/\D/g, '').length;

  R.push({ kind: 'phone', re: /\+(?!82)[1-9]\d{0,2}(?:[- .]?\(?\d{1,4}\)?){2,5}/g, edge: 'digit',
    test: (m) => count(m[0]) >= 8 && count(m[0]) <= 15 && { sure: true } });
  // 미국: (415) 555-0132, 415-555-0132
  R.push({ kind: 'phone', only: ['us'], re: /\(?[2-9]\d{2}\)?[-. ]\d{3}[-. ]\d{4}/g, edge: 'digit', test: () => ({ sure: true }) });
  // 일본: 03-1234-5678, 090-1234-5678 (숫자 10~11자리)
  R.push({ kind: 'phone', only: ['jp'], re: /0\d{1,4}-\d{1,4}-\d{4}/g, edge: 'digit',
    test: (m) => count(m[0]) >= 10 && count(m[0]) <= 11 && { sure: true } });
  // 중국 휴대전화: 138 1234 5678
  R.push({ kind: 'phone', only: ['cn'], re: /1[3-9]\d(?:[- ]?\d{4}){2}/g, edge: 'digit', test: () => ({ sure: true }) });
}
