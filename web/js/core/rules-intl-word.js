// 외국어 낱말 규칙: 영어·일본어·중국어 민감정보 낱말, 비밀번호·생년월일 열쇠말. 고른 나라와 상관없이 쓴다.
'use strict';
{
  const PG = globalThis.PG, U = PG.core.u;
  const R = (PG.core.rules = PG.core.rules || []);
  const EN = 'diabetes|cancer|schizophrenia|dementia|hepatitis|tuberculosis|diagnos(?:is|ed)|medical (?:history|record|condition)|' +
    'disabilit(?:y|ies)|religious belief|religion|trade union|union member(?:ship)?|political (?:party|opinion)|' +
    'criminal (?:record|conviction|history)|sexual orientation|sex life|genetic (?:data|test)|biometric|(?:racial|ethnic) origin|immigration status';
  const JA = '病歴|病名|診断|障害者|障がい者|信条|宗教|犯罪歴|犯罪の経歴|前科|人種|社会的身分|労働組合|うつ病|糖尿病|癌';
  const ZH = '病历|病史|诊断|残疾|宗教信仰|犯罪记录|种族|工会|特定身份|医疗健康|行踪轨迹|生物识别';
  R.push({ kind: 'sensitive', re: new RegExp('\\b(?:' + EN + ')\\b', 'gi'), test: () => ({ sure: false }) });
  R.push({ kind: 'sensitive', re: new RegExp(JA + '|' + ZH, 'g'), test: () => ({ sure: false }) });

  // 「パスワード：値」「密码：值」: 값은 영문·숫자·기호 3자 이상
  R.push({ kind: 'password', re: /(パスワード|暗証番号|密码|口令|passcode)\s*(?:[:=：]|は|が|为|是)\s*([\x21-\x7e]{3,})/gi, test: (m) => {
    const v = m[2].replace(/[.,;)\]'"]+$/, ''), s = m.index + m[0].length - m[2].length;
    return v.length >= 3 && /[A-Za-z0-9]/.test(v) && { start: s, end: s + v.length, sure: true };
  } });

  // 「生年月日：1990年3月15日」「出生日期：1990-03-15」
  const KEY = '(?:生年月日|誕生日|出生日期|出生年月日?)';
  const DAY = '((?:19|20)\\d{2}\\s?[-./年]\\s?\\d{1,2}\\s?[-./月]\\s?\\d{1,2}[日号]?)';
  R.push({ kind: 'birth', edge: 'digit', re: new RegExp(KEY + '[\\s:：=()は为是,]*' + DAY, 'g'), test: (m) => {
    const n = m[1].match(/\d+/g).map(Number), s = m.index + m[0].length - m[1].length;
    return U.isDate(n[0], n[1], n[2]) && { start: s, end: s + m[1].length, sure: true };
  } });
}
