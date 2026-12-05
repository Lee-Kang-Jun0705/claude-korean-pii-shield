// 미국 캘리포니아 표: CCPA(캘리포니아 민법 1798.140). 원문: cppa.ca.gov 의 CCPA 법조문 PDF
// (v)(1) 개인정보 정의, (ae)(1)(A) 사회보장·운전면허·주 신분증·여권 번호, (ae)(1)(B) 계좌 접속 비밀번호, (ae)(1)(D)·(2) 민감정보
'use strict';
{
  const C = globalThis.PG.core, L = 'CCPA 1798.140';
  const ID = [L + '(ae)(1)(A)', '사회보장번호·운전면허·주 신분증·여권 번호는 CCPA 의 민감 개인정보입니다. 지워야 합니다.'];
  C.regions.us = { name: '미국 캘리포니아', law: 'CCPA(캘리포니아 소비자 개인정보 보호법)',
    note: '사회보장번호·여권·운전면허 번호, 계좌 비밀번호, 인종·종교·노조·건강 같은 민감 개인정보를 지웁니다.' };
  C.lawTables.us = Object.assign(C.same(['rrn', 'frn', 'mynumber', 'cnid'], ['red', '', C.FOREIGN]),
    C.same(C.PI_KINDS, ['yellow', L + '(v)(1)']), {
      ssn: ['red'].concat(ID), passport: ['red'].concat(ID), driver: ['red'].concat(ID),
      password: ['red', L + '(ae)(1)(B)', '계좌·카드에 들어가는 비밀번호나 접속 정보는 CCPA 의 민감 개인정보입니다. 지워야 합니다.'],
      sensitive: ['red', L + '(ae)', '인종·시민권·종교·노조 가입·건강·성생활·유전 정보는 CCPA 의 민감 개인정보입니다. 낱말만 보고 찾았으니 확인이 필요합니다.'],
    });
}
