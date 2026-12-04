// 사람 묶기: 같은 이름은 한 사람, 같은 행·바로 앞 이름의 전화·메일·주소·생일은 그 사람에게 딸린 정보
'use strict';
{
  const C = globalThis.PG.core;
  const ROLES = [
    [/고객|구매자|주문자|의뢰인|회원|민원/, '고객'], [/신청인|신청자|지원자|응시자/, '신청인'], [/환자|보호자/, '환자'],
    [/학생|수강생|학부모|원생|수험생/, '학생'], [/담당|문의자|작성자/, '담당자'], [/대표/, '대표'], [/강사|교수|교사/, '강사'],
    [/직원|사원|임직원|근무자|재직|대리|과장|차장|부장|팀장|실장|주임|계장|주무관|사무관/, '직원'],
  ];
  const DEP = { phone: 1, email: 1, address: 1, birth: 1 };
  const roleOf = (hints) => {
    for (const h of hints) for (const r of ROLES) if (r[0].test(h)) return r[1];
    return null;
  };

  // 머리글·앞 낱말·직함(hints)에서 역할을 고른다. 못 고르면 '사람'. 이름 조각과 딸린 정보 조각에 person 을 단다.
  C.link = function (segments, fs, hints) {
    const people = [], byName = {}, segOf = {}, kept = {}, inSeg = {}, firstOf = new Map();
    segments.forEach((s) => { segOf[s.id] = s; });
    const names = fs.filter((f) => f.kind === 'name');
    names.forEach((f) => {
      const p = byName[f.text] || (byName[f.text] = { id: 'p' + (people.length + 1), name: f.text, role: '사람' });
      if (people.indexOf(p) < 0) people.push(p);
      f.person = p.id;
      (inSeg[f.segId] = inSeg[f.segId] || []).push(f);
      if (segOf[f.segId].group != null && !firstOf.has(segOf[f.segId].group)) firstOf.set(segOf[f.segId].group, f);
      const ks = (kept[p.id] = kept[p.id] || new Set());
      (hints[f.id] || []).forEach((h) => { if (h) ks.add(h); });
    });
    people.forEach((p) => { p.role = roleOf(Array.from(kept[p.id])) || '사람'; });
    fs.filter((f) => DEP[f.kind]).forEach((f) => {
      const g = segOf[f.segId].group;
      const near = (inSeg[f.segId] || []).filter((n) => n.end <= f.start && f.start - n.end <= 40).pop();
      const row = g == null ? null : firstOf.get(g);
      if (near || row) f.person = (near || row).person;
    });
    return people;
  };
}
