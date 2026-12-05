// 중국 표: 개인정보보호법(中华人民共和国个人信息保护法). 원문: 중국 전국인민대표대회 누리집
// 제4조 개인정보 정의, 제28조 민감 개인정보(생체·종교·특정 신분·의료 건강·금융 계좌·행적, 14세 미만)
'use strict';
{
  const C = globalThis.PG.core, L = '중국 개인정보보호법 제';
  const MONEY = [L + '28조', '금융 계좌 정보는 민감 개인정보입니다. 지워야 합니다.'];
  C.regions.cn = { name: '중국', law: '개인정보보호법',
    note: '신분증번호, 카드·계좌 같은 금융 계좌, 종교·의료 건강 같은 민감 개인정보를 지우고, 여권·운전면허 번호는 이름·연락처처럼 다룹니다.' };
  C.lawTables.cn = Object.assign(C.same(['rrn', 'frn', 'ssn', 'mynumber'], ['red', '', C.FOREIGN]),
    C.same(C.PI_KINDS.concat(['passport', 'driver']), ['yellow', L + '4조']), {
      cnid: ['red', '', C.SAFE + '신분증번호가 새면 남이 그 사람인 척할 수 있어 지웁니다.'],
      card: ['red'].concat(MONEY), account: ['red'].concat(MONEY),
      sensitive: ['red', L + '28조', '종교·특정 신분·의료 건강·행적 같은 정보는 민감 개인정보입니다. 낱말만 보고 찾았으니 확인이 필요합니다.'],
    });
}
