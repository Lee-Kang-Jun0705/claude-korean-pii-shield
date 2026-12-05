// 외국 이름·주소 규칙: 「Customer name: Emily Carter」「氏名：佐藤 美咲」「姓名：王丽娜」「Address: …」처럼 머리글 뒤에 쓴 값을 잡는다.
// 고른 나라와 상관없이 쓴다. 같은 이름의 다른 자리는 names-same.js 가 이어 잡는다.
'use strict';
{
  const PG = globalThis.PG;
  const R = (PG.core.rules = PG.core.rules || []);
  // 머리글 낱말 → 사람 역할(people.js 가 읽는 한국어 낱말)
  const ROLE = [[/customer|client|member|顧客|会員|客户|会员/i, '고객'], [/patient|患者/i, '환자'], [/applicant|申込|申請|申请/i, '신청인'],
    [/student|学生|生徒/i, '학생'], [/staff|agent|contact|representative|担当|负责|联系/i, '담당자'], [/employee|社員|员工/i, '직원']];
  const roleOf = (head) => { const r = ROLE.find((x) => x[0].test(head)); return r ? [r[1]] : []; };
  const SEP = '[ \\t]*[:：][ \\t]*([^\\n\\r]+)';
  // 「File name:」「Username:」처럼 앞에 다른 낱말이 붙은 name 은 사람 이름 칸이 아니다
  const EN_HEAD = '(?<![A-Za-z]|[A-Za-z][ \\t])(?:(?:customer|client|patient|applicant|student|employee|member|full)[ \\t]+name|name|' +
    'staff|agent|contact person|representative|patient|customer|client|applicant)';
  const CJK_HEAD = '顧客名|氏名|お名前|名前|患者名|担当者?|申込者|申請者|社員名|会員名|客户姓名|患者姓名|姓名|名字|负责人|联系人|申请人|员工姓名';
  const CJK = '[\\u4e00-\\u9fff々ぁ-んァ-ヶー]';
  const VAL = new RegExp("^(?:[A-Z][a-z'’-]+(?:[ \\t][A-Z][a-z'’-]+){1,2}(?![A-Za-z])|" + CJK + '{1,5}(?:[ \\t　]' + CJK + '{1,5})?)');
  const TAIL = /(?:さん|さま|様|氏|殿|くん|ちゃん|先生|女士|小姐)$/;
  const valueAt = (m) => m.index + m[0].length - m[2].length;

  R.push({ kind: 'name', re: new RegExp('(' + EN_HEAD + '|' + CJK_HEAD + ')' + SEP, 'gi'), test: (m) => {
    const v = VAL.exec(m[2]);
    if (!v) return false;
    const name = v[0].replace(TAIL, ''), s = valueAt(m);
    return name.replace(/\s/g, '').length >= 2 && { start: s, end: s + name.length, sure: true, hint: roleOf(m[1]) };
  } });

  // 주소 칸: 머리글 뒤 그 줄 끝까지. 숫자나 지명 글자가 있어야 주소로 본다.
  const ADDR = '(?<![A-Za-z])(?:(?:home|mailing|street|postal)[ \\t]+)?address|住所|所在地|家庭住址|通讯地址|联系地址|地址|住址';
  R.push({ kind: 'address', re: new RegExp('(' + ADDR + ')' + SEP, 'gi'), test: (m) => {
    const v = m[2].replace(/[\s.;]+$/, ''), s = valueAt(m);
    return v.length >= 5 && /\d|[都道府県市区町村省县路街]/.test(v) && { start: s, end: s + v.length, sure: true };
  } });
}
