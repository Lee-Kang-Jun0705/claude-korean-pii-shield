// 다시 검사: 만든 파일을 다시 열어, 지우거나 바꾼 글자가 남아 있지 않은지 확인한다.
'use strict';
{
  const PG = globalThis.PG;

  // 이 문서에서 사라져야 하는 글자들 (그대로 두기로 한 글자와 같은 것은 뺀다)
  function gone(it) {
    const keep = {};
    const out = {};
    it.scan.findings.forEach((f) => { if (f.action === 'keep') keep[f.text] = true; });
    it.scan.findings.forEach((f) => { if (f.action !== 'keep' && !keep[f.text] && f.text.length >= 2) out[f.text] = true; });
    return Object.keys(out);
  }

  // → 남아 있는 글자 목록(없으면 빈 목록). 다시 열 수 없는 형식이면 null.
  PG.app.verify = async function (it, out) {
    let doc;
    try { doc = await PG.formats.open('검사.' + out.ext, out.bytes); } catch (e) { return null; }
    const all = doc.segments.map((s) => s.text).join('\n');
    return gone(it).filter((t) => all.indexOf(t) >= 0);
  };

  // 다시 검사한 결과를 쉬운 말 한 줄로
  PG.app.verifyText = function (out) {
    if (out.left === null) return '만든 파일을 다시 열어 검사하지는 못했습니다. 열어서 눈으로 확인해 주세요.';
    if (!out.left.length) return '다시 검사했습니다. 가린 글자가 결과 파일에 남아 있지 않습니다.';
    return '주의: 가린 글자 ' + out.left.length + '개가 결과 파일의 다른 곳에 남아 있습니다 (' + PG.ui.clip(out.left.join(', '), 60) + '). 고치러 돌아가 자세히 보기에서 확인해 주세요.';
  };
}
