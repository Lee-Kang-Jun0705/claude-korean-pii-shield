// 찾기 규칙이 함께 쓰는 도구: 번호 앞뒤 검사, 날짜·카드 검사, 꼬리표 자리, 앞뒤 문맥
'use strict';
{
  const PG = globalThis.PG;
  PG.core = PG.core || {};
  // 가려 둔 꼬리표: [삭제:주민등록번호] [고객A] [고객A·전화] [전화1]
  const TAG = /\[삭제:[가-힣 ·]{1,12}\]|\[[가-힣]{1,6}(?:[A-Z]{1,3}|\d{1,3})(?:·[가-힣]{1,4}\d{0,2})?\]/g;

  // 앞뒤가 같은 종류 글자나 이어진 번호(1234-)가 아닌지 본다(뒤돌아보기 정규식 대신). kind: 'digit' | 'alnum'
  function edge(t, s, e, kind) {
    const re = kind === 'alnum' ? /[0-9A-Za-z]/ : /[0-9]/;
    const a = t[s - 1], b = t[e];
    if ((a && re.test(a)) || (b && re.test(b))) return false;
    if (kind === 'alnum') return true;
    if (a === '-' && /\d/.test(t[s - 2] || '')) return false;
    return !(b === '-' && /\d/.test(t[e + 1] || ''));
  }
  function isDate(y, m, d) {
    const dt = new Date(Date.UTC(y, m - 1, d));
    return m >= 1 && m <= 12 && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
  }
  // 카드번호 검사(룬): 숫자만 넘긴다
  function luhn(digits) {
    let sum = 0, alt = false;
    for (let i = digits.length - 1; i >= 0; i--) {
      let n = +digits[i];
      if (alt) { n *= 2; if (n > 9) n -= 9; }
      sum += n;
      alt = !alt;
    }
    return sum % 10 === 0;
  }
  function tagRanges(t) {
    return Array.from(t.matchAll(TAG)).map((m) => [m.index, m.index + m[0].length]);
  }
  // 규칙의 test 가 쓰는 문맥: 머리글 + 앞 24글자(hint)에 낱말이 있는지 has(정규식)로 묻는다
  function ctxAt(seg, s, e) {
    const t = seg.text, hint = (seg.label || '') + ' ' + t.slice(Math.max(0, s - 24), s);
    return { text: t, label: seg.label || '', after: t.slice(e, e + 8), hint: hint, has: (re) => re.test(hint) };
  }
  PG.core.u = { edge: edge, isDate: isDate, luhn: luhn, tagRanges: tagRanges, ctxAt: ctxAt };
}
