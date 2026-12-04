// 주소 찾기 규칙: 시도+시군구+도로명+번호, 시군구+동+번지, 시군구 없는 「역삼동 123-45」
'use strict';
{
  const PG = globalThis.PG;
  const R = (PG.core.rules = PG.core.rules || []);
  const SIDO = '(?:서울특별시|서울시|서울|부산광역시|부산시|부산|대구광역시|대구시|대구|인천광역시|인천시|인천|광주광역시|광주시|광주|' +
    '대전광역시|대전시|대전|울산광역시|울산시|울산|세종특별자치시|세종시|세종|경기도|경기|강원특별자치도|강원도|강원|충청북도|충북|' +
    '충청남도|충남|전북특별자치도|전라북도|전북|전라남도|전남|경상북도|경북|경상남도|경남|제주특별자치도|제주도|제주)';
  const SGG = '[가-힣]{1,5}(?:시|군|구)(?:\\s?[가-힣]{1,5}구)?';
  const ROAD = '[가-힣0-9]{1,12}(?:대로|로|길)(?:\\s?\\d{1,3}번?길)?';
  const BLD = '(?:아파트|빌라|빌딩|타워|오피스텔|맨션)';
  // 뒤에 붙는 건물·동·호·층 (「(역삼동)」 「한빛빌딩 3층」 「101동 202호」)
  const DETAIL = '(?:[ ,]*(?:\\([^)\\n]{1,20}\\)|(?:[가-힣A-Za-z0-9]{2,12}' + BLD + '\\s?)?\\d{1,4}동\\s?\\d{1,4}호|' +
    '[가-힣A-Za-z0-9]{2,12}' + BLD + '(?:\\s?\\d{1,2}층)?|\\d{1,4}호|\\d{1,2}층))*';
  const HEAD = '(?:' + SIDO + '\\s?)?' + SGG + '\\s?';
  const STARTS = new RegExp('^' + SIDO);
  const NUM = '\\d{1,4}(?:-\\d{1,4})?';
  const ROAD_RE = new RegExp(HEAD + ROAD + '\\s?' + NUM + DETAIL, 'g');
  const JIBUN_RE = new RegExp(HEAD + '[가-힣0-9]{1,8}(?:동|읍|면|리)\\s?(?:산\\s?)?' + NUM + '(?:번지)?' + DETAIL, 'g');

  // 시도로 시작하면 확실, 시군구부터 시작하면 확실하지 않음
  R.push({ kind: 'address', re: ROAD_RE, test: (m) => ({ sure: STARTS.test(m[0]) }) });
  R.push({ kind: 'address', re: JIBUN_RE, test: (m) => ({ sure: STARTS.test(m[0]) }) });
  R.push({ kind: 'address', re: /[가-힣0-9]{1,8}동\s?(?:\d{1,4}-\d{1,4}(?:번지)?|\d{1,4}번지)/g, test: () => ({ sure: false }) });
}
