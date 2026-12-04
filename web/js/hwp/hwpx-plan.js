// HWPX 고쳐 쓰기 (1-2): 한 문단을 고칠 자리 목록 만들기
'use strict';
{
  const PG = globalThis.PG;
  const hwp = (PG.hwp = PG.hwp || {});
  const esc = PG.xml.esc;

  // 한 문단(target = { atoms, text })을 고칠 자리 목록 [{ from, to, xml }]
  hwp.plan = function (target, ch) {
    const out = [];
    if (hwp.consistent(target.text, ch)) {
      let at = 0;
      target.atoms.forEach((a) => {
        const r = hwp.rewrite(a, at, ch.edits);
        at += a.text.length;
        if (r !== null) out.push({ from: a.from, to: a.to, xml: esc(r) });
      });
      return out;
    }
    let first = true; // edits 를 믿을 수 없으면 고친 글자 전체를 첫 글자 조각에 넣고 나머지 글자는 비운다
    target.atoms.forEach((a) => {
      out.push({ from: a.from, to: a.to, xml: first && !a.ctl ? esc(ch.text) : '' });
      if (!a.ctl) first = false;
    });
    return out;
  };
}
