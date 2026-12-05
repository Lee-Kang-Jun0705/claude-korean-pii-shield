// 나라별 번호 찾기 규칙: 미국 사회보장번호, 일본 마이넘버, 중국 신분증번호, 유럽 IBAN 계좌, 다른 나라 전화번호.
// only 가 있는 규칙은 그 나라를 골랐을 때만 쓴다(hits.js 가 거른다).
'use strict';
{
  const PG = globalThis.PG, C = PG.core, U = C.u;
  const R = (C.rules = C.rules || []);
  const YEAR = new Date().getFullYear();
  const is = (id) => C.region === id;

  // 사회보장번호 123-45-6789: 앞 3자리 000·666·900번대, 가운데 00, 끝 0000 은 매기지 않는 번호다. 낱말이 없으면 미국을 골랐을 때만.
  R.push({ kind: 'ssn', re: /(\d{3})([- ])(\d{2})\2(\d{4})/g, edge: 'digit', test: (m, c) => {
    if (/^(?:000|666|9)/.test(m[1]) || m[3] === '00' || m[4] === '0000') return false;
    const near = c.has(/ssn|social\s?security|사회보장/i);
    return (near || is('us')) && { sure: near };
  } });

  // 마이넘버 12자리: 끝자리 검사(앞 11자리에 오른쪽부터 2~7, 2~6 을 곱한 합)를 통과해야 한다.
  // 낱말이 있거나, 일본을 골랐고 4-4-4 로 나눠 적었을 때만.
  function myOk(d) {
    let s = 0;
    for (let n = 1; n <= 11; n++) s += +d[11 - n] * (n <= 6 ? n + 1 : n - 5);
    const r = s % 11;
    return +d[11] === (r <= 1 ? 0 : 11 - r);
  }
  R.push({ kind: 'mynumber', re: /\d{4}([- ]?)\d{4}\1\d{4}/g, edge: 'digit', test: (m, c) => {
    if (!myOk(m[0].replace(/\D/g, ''))) return false;
    const near = c.has(/マイナンバー|個人番号|my\s?number|마이넘버/i);
    return (near || (is('jp') && !!m[1])) && { sure: near };
  } });

  // 중국 신분증번호 18자리: 7~14번째가 실제 날짜이고 끝자리 검사(GB 11643)를 통과해야 한다. 어느 나라를 골라도 잡는다.
  const CW = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
  R.push({ kind: 'cnid', re: /\d{17}[\dXx]/g, edge: 'alnum', test: (m) => {
    const d = m[0], s = CW.reduce((a, w, i) => a + w * +d[i], 0), y = +d.slice(6, 10);
    return '10X98765432'[s % 11] === d[17].toUpperCase() && y >= 1900 && y <= YEAR &&
      U.isDate(y, +d.slice(10, 12), +d.slice(12, 14)) && { sure: true };
  } });

  // IBAN(유럽 계좌): 나라 글자 2 + 검사 숫자 2 + 나머지, 97로 나눈 나머지가 1 이어야 한다.
  function mod97(s) {
    let x = 0;
    for (const ch of s.slice(4) + s.slice(0, 4)) for (const k of (/\d/.test(ch) ? ch : String(ch.charCodeAt(0) - 55))) x = (x * 10 + +k) % 97;
    return x === 1;
  }
  R.push({ kind: 'account', re: /[A-Z]{2}\d{2}(?: ?[A-Z0-9]{4}){2,7}(?: ?[A-Z0-9]{1,3})?/g, edge: 'alnum', test: (m) => {
    const s = m[0].replace(/ /g, '');
    return s.length >= 15 && s.length <= 34 && mod97(s) && { sure: true };
  } });
}
