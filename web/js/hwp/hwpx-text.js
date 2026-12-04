// HWPX 훑기 (1): hp:t 안의 글자를 조각(atom)으로 담는다. 탭·줄바꿈 같은 표시도 글자 한 자로 센다.
'use strict';
{
  const PG = globalThis.PG;
  const hwp = (PG.hwp = PG.hwp || {});
  // 한글이 hp:t 안에 쓰는 표시와 그것이 뜻하는 글자 (탭·줄바꿈·묶음 빈칸·고정폭 빈칸·하이픈)
  const CTL = { 'hp:tab': '\t', 'hp:lineBreak': '\n', 'hp:nbSpace': '\u00a0', 'hp:fwSpace': '\u3000', 'hp:hyphen': '\u00ad' };

  function addText(st, para, to) {
    para.atoms.push({ text: PG.xml.unesc(st.xml.slice(st.last, to)), from: st.last, to: to });
  }
  function addCtl(para, name, from, to) {
    para.atoms.push({ ctl: true, text: CTL[name], from: from, to: to });
  }

  // st.inT 인 동안 만나는 태그마다 불린다: 태그 앞의 글자 덩어리를 담고, 탭·줄바꿈 표시를 담는다.
  hwp.textToken = function (st, tok) {
    const para = st.pstack[st.pstack.length - 1];
    if (!st.pend && para && tok.from > st.last) addText(st, para, tok.from);
    if (tok.name === 'hp:t' && tok.type === 'close') st.inT = false;
    else if (!para || (!CTL[tok.name] && !st.pend)) return;
    else if (st.pend) {
      if (tok.type === 'close' && tok.name === st.pend.name) { addCtl(para, tok.name, st.pend.from, tok.to); st.pend = null; }
    } else if (tok.type === 'self') addCtl(para, tok.name, tok.from, tok.to);
    else if (tok.type === 'open') st.pend = { name: tok.name, from: tok.from };
  };
}
