// 번호 찾기 규칙(2): 전화번호(휴대전화·유선·+82, 엑셀이 0을 뗀 번호), 메일 주소
'use strict';
{
  const PG = globalThis.PG;
  const R = (PG.core.rules = PG.core.rules || []);
  const MOB = '01[016789][-. ]?\\d{3,4}[-. ]?\\d{4}';
  const INTL = '\\+82[- ]?\\(?0?\\)?[- ]?\\d{1,2}[- ]?\\d{3,4}[- ]?\\d{4}';
  const LAND = '\\(?(?:02|0[3-6][1-5]|070|080|050\\d?)\\)?[-. ]?\\d{3,4}[-. ]\\d{4}';
  const PHONE_WORD = /전화|연락|휴대|핸드폰|폰|tel|mobile|cell/i;

  R.push({ kind: 'phone', re: new RegExp(INTL + '|' + MOB + '|' + LAND, 'g'), edge: 'digit', test: () => ({ sure: true }) });

  // 엑셀이 숫자로 바꿔 줄표·앞의 0이 사라진 번호: 머리글이나 앞 낱말이 전화·연락처일 때만 잡는다.
  R.push({ kind: 'phone', re: /\d{9,11}/g, edge: 'digit', test: (m, c) => {
    if (!c.has(PHONE_WORD)) return false;
    return /^(?:0(?:1[016789]|2|[3-6][1-5]|70)|1[016789])\d+$/.test(m[0]) && { sure: true };
  } });

  // 앞부분은 64자까지(메일 규격): 긴 글자 덩어리에서 시작 자리마다 끝까지 훑어 느려지는 것을 막는다
  R.push({ kind: 'email', re: /[A-Za-z0-9._%+-]{1,64}@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+/g, edge: 'alnum', test: () => ({ sure: true }) });
}
