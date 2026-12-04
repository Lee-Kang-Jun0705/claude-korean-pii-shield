// 번호 찾기 규칙(3): 계좌번호, 비밀번호
'use strict';
{
  const PG = globalThis.PG;
  const R = (PG.core.rules = PG.core.rules || []);
  const WORD = /계좌|예금|입금|송금|이체|은행|뱅크|bank/i;
  const BANK = /계좌|예금|입금|송금|이체|은행|뱅크|bank|국민|신한|우리|하나|농협|기업|SC제일|씨티|카카오|토스|우체국|새마을|신협|수협|IBK|KB|NH/i;

  // 줄표로 3묶음 이상 이어진 10~16자리, 또는 은행 낱말 옆의 10~14자리. 은행·계좌 낱말이 가까이 있으면 확실, 아니면 확실하지 않음.
  R.push({ kind: 'account', re: /\d{2,6}(?:-\d{2,8}){2,4}|\d{10,14}/g, edge: 'digit', test: (m, c) => {
    const dashed = m[0].indexOf('-') >= 0, n = m[0].replace(/-/g, '').length;
    const near = dashed ? c.has(BANK) : c.has(WORD);
    if (n < 10 || n > 16 || c.has(/사업자/)) return false;
    if (!near && /^\d{3}-\d{2}-\d{5}$/.test(m[0])) return false;
    return (near || dashed) && { sure: near };
  } });

  // 「비밀번호: 값」「암호는 값」「PW=값」: 값은 영문·숫자·기호 3자 이상. 한글 비밀번호는 잡지 못한다.
  const PWKEY = '비밀번호|암호|패스워드|비번|password|passwd|pw|pin';
  R.push({ kind: 'password', re: new RegExp('(' + PWKEY + ')\\s*(?:\\([^)\\n]{0,10}\\))?\\s*(?:[:=：]|은|는|이|가)' +
    '\\s*([\\x21-\\x7e]{3,})', 'gi'),
    test: (m, c) => {
      if (/^[a-z]/i.test(m[1]) && /[A-Za-z]/.test(c.text[m.index - 1] || '')) return false;
      const v = m[2].replace(/[.,;)\]'"]+$/, ''), s = m.index + m[0].length - m[2].length;
      return v.length >= 3 && /[A-Za-z0-9]/.test(v) && { start: s, end: s + v.length, sure: true };
    } });
  // 「pin 1234」처럼 구분 기호 없이 낱말 뒤에 숫자만 오는 핀 번호
  R.push({ kind: 'password', edge: 'digit', re: /\bpin\s+(\d{4,8})/gi,
    test: (m) => ({ start: m.index + m[0].length - m[1].length, end: m.index + m[0].length, sure: true }) });
}
