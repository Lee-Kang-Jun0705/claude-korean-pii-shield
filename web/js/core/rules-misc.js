// 찾기 규칙: 생년월일(「생년월일·생일·출생」 낱말 뒤의 날짜), 사번·학번·차량번호 등
'use strict';
{
  const PG = globalThis.PG, U = PG.core.u;
  const R = (PG.core.rules = PG.core.rules || []);
  const DATE = '(?:(?:19|20)\\d{2}\\s?[-./년]\\s?\\d{1,2}\\s?[-./월]\\s?\\d{1,2}일?|\\d{2}[-./]\\d{1,2}[-./]\\d{1,2}|(?:19|20)\\d{6}|\\d{6})';
  const KEY = '(?:생년월일|생일|출생일?|생년|birth(?:day|date)?|DOB)';
  PG.core.DATE = DATE;

  // 날짜가 실제로 있는 날인지 본다(두 자리 해는 26 보다 크면 1900년대)
  PG.core.okDate = function (s) {
    const n = s.match(/\d+/g), d = s.replace(/\D/g, '');
    let a = n.length === 3 ? n : d.length === 8 ? [d.slice(0, 4), d.slice(4, 6), d.slice(6)] : [d.slice(0, 2), d.slice(2, 4), d.slice(4)];
    a = a.map(Number);
    return U.isDate(a[0] < 100 ? (a[0] > 26 ? 1900 : 2000) + a[0] : a[0], a[1], a[2]);
  };
  R.push({ kind: 'birth', edge: 'digit', re: new RegExp(KEY + '(?:[\\s:：=()은는이가,]|일자|일)*(' + DATE + ')', 'gi'), test: (m) => {
    const s = m.index + m[0].length - m[1].length;
    return PG.core.okDate(m[1]) && { start: s, end: s + m[1].length, sure: true };
  } });
  // 「생일은 3월 15일」처럼 해가 없는 날, 「1990.03.15생」처럼 날짜 뒤에 「생」이 붙은 말
  R.push({ kind: 'birth', edge: 'digit', re: new RegExp(KEY + '(?:[\\s:：=()은는이가,]|일자|일)*(\\d{1,2}월\\s?\\d{1,2}일)', 'gi'), test: (m) => {
    const n = m[1].match(/\d+/g).map(Number), s = m.index + m[0].length - m[1].length;
    return U.isDate(2000, n[0], n[1]) && { start: s, end: s + m[1].length, sure: true };
  } });
  R.push({ kind: 'birth', edge: 'digit', re: new RegExp('(' + DATE + ')\\s?(?:생|출생)(?![가-힣])', 'g'),
    test: (m) => PG.core.okDate(m[1]) && { start: m.index, end: m.index + m[1].length, sure: true } });

  // 차량번호(12가3456): 글자가 번호판 글자일 때만. 확실하지 않음.
  R.push({ kind: 'etc', edge: 'digit', re: /\d{2,3}[가나다라마거너더러머버서어저고노도로모보소오조구누두루무부수우주하허호배]\s?\d{4}/g, test: () => ({ sure: false }) });

  // 「사번: 12345」「학번 20241234」
  R.push({ kind: 'etc', re: /(?:사번|학번|사원번호|직원번호|수험번호|환자번호|회원번호|차량번호)\s*[:：=]?\s*([A-Za-z0-9-]{4,16})/g, test: (m) => {
    const s = m.index + m[0].length - m[1].length;
    return /\d/.test(m[1]) && { start: s, end: s + m[1].length, sure: false };
  } });
}
