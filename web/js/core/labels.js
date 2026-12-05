// 표의 머리글(label)을 보고 칸 전체를 한 종류로 잡는 규칙: 비밀번호·주소·사번류·민감정보·생년월일 칸
'use strict';
{
  const PG = globalThis.PG, C = PG.core;
  const NOT_ADDR = /메일|e-?mail|url|홈페이지|ip/i;
  const ID_LABEL = /사번|학번|사원번호|직원번호|수험번호|환자번호|회원번호|차량번호/;
  const SENS_LABEL = /병명|진단명|질병|질환|장애\s?(?:유형|등급)|종교|범죄경력|전과|노조|정당|病名|病歴|病历|病史|宗教|信条|diagnosis|religion|disability/i;
  const ADDR_LABEL = /주소|소재지|거주지|자택|배송지|住所|所在地|地址|住址|^address$|home address|mailing address/i;
  // 외국어 이름 칸(한국어 이름은 names-*.js 가 찾는다)
  const NAME_LABEL = /^(?:氏名|名前|姓名|full ?name|name)$/i;
  // label: 머리글 검사, ok: 칸 글자 검사, sure: 확실한지
  const CELLS = [
    { kind: 'password', label: (L) => /비밀번호|암호|패스워드|password|^pw$|パスワード|暗証番号|密码/i.test(L), ok: () => true, sure: true },
    { kind: 'address', label: (L) => ADDR_LABEL.test(L) && !NOT_ADDR.test(L),
      ok: (b) => b.length >= 6 && /[가-힣\u3040-\u30ff\u4e00-\u9fff]|[A-Za-z].*\d|\d.*[A-Za-z]/.test(b), sure: true },
    { kind: 'name', label: (L) => NAME_LABEL.test(L.trim()), ok: (b) => b.length <= 40 && !/[\d@가-힣]/.test(b), sure: false },
    { kind: 'etc', label: (L) => ID_LABEL.test(L), ok: (b) => b.length <= 20 && /\d/.test(b), sure: false },
    { kind: 'sensitive', label: (L) => SENS_LABEL.test(L), ok: (b) => b.length <= 30, sure: false },
    { kind: 'birth', label: (L) => /생년월일|생일|출생|生年月日|誕生日|出生日期|^birth|date of birth|^dob$/i.test(L), ok: (b) => new RegExp('^' + C.DATE + '$').test(b) && C.okDate(b), sure: true },
  ];

  // ctx.prev[id] = 같은 줄 바로 앞 칸 글자(세로 머리글 표의 행 머리글). 열 머리글과 행 머리글 둘 다 본다.
  C.cellHits = function (seg, ctx) {
    const Ls = [seg.label, ctx && ctx.prev[seg.id]].filter(Boolean), body = seg.text.trim();
    const lead = seg.text.length - seg.text.trimStart().length;
    if (!Ls.length || !body) return [];
    return CELLS.filter((r) => Ls.some(r.label) && r.ok(body))
      .map((r) => ({ start: lead, end: lead + body.length, kind: r.kind, sure: r.sure }));
  };
}
