// 유럽연합 표: GDPR(규정 2016/679). 원문: eur-lex.europa.eu
// 제4조 제1호 개인정보 정의(식별번호 포함), 제9조 특수 범주, 제10조 범죄경력, 제87조 국가 식별번호
'use strict';
{
  const C = globalThis.PG.core, L = 'GDPR 제';
  const NID = [L + '87조', '나라에서 매긴 신분 번호입니다. GDPR 제87조는 이런 번호를 알맞은 보호 장치 아래에서만 쓰게 하므로 지웁니다.'];
  const PI = ['yellow', L + '4조 제1호'];
  C.regions.eu = { name: '유럽연합', law: 'GDPR(일반 개인정보 보호 규정)',
    note: '나라에서 매긴 신분 번호와 제9조·제10조 민감정보를 지우고, 여권·운전면허 번호는 이름·연락처처럼 다룹니다.' };
  C.lawTables.eu = Object.assign(C.same(['rrn', 'frn', 'ssn', 'mynumber', 'cnid'], ['red'].concat(NID)), C.same(C.PI_KINDS, PI), {
    passport: PI.concat('여권번호는 사람을 알아볼 수 있는 식별번호라 개인정보입니다(GDPR 제4조 제1호). 가려야 합니다.'),
    driver: PI.concat('운전면허번호는 사람을 알아볼 수 있는 식별번호라 개인정보입니다(GDPR 제4조 제1호). 가려야 합니다.'),
    sensitive: ['red', L + '9조·제10조', '인종·정치 견해·종교·노조 가입·건강·성생활 정보(제9조)와 범죄경력(제10조)은 특별히 보호해야 합니다. 낱말만 보고 찾았으니 확인이 필요합니다.'],
  });
}
