// XML 을 글자로만 훑는 도구 (DOMParser 없이): 태그 하나하나의 종류·이름·속성·위치를 돌려준다.
'use strict';
{
  const PG = globalThis.PG;
  const hwp = (PG.hwp = PG.hwp || {});
  const TAG = /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[[\s\S]*?\]\]>|<(\/?)([A-Za-z_][\w:.\-]*)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>/g;

  // [{ type: 'open' | 'close' | 'self' | 'other', name, attrs, from, to }] — from·to 는 xml 안의 글자 위치
  hwp.tokens = function (xml) {
    const out = [];
    let m;
    TAG.lastIndex = 0;
    while ((m = TAG.exec(xml))) {
      const type = m[2] === undefined ? 'other' : m[1] ? 'close' : m[4] ? 'self' : 'open';
      out.push({ type: type, name: m[2], attrs: m[3] || '', from: m.index, to: TAG.lastIndex });
    }
    return out;
  };

  // 속성 값 하나 (없으면 '')
  hwp.attr = function (attrs, name) {
    const m = new RegExp('(?:^|\\s)' + name + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\')').exec(attrs);
    return m ? PG.xml.unesc(m[1] !== undefined ? m[1] : m[2]) : '';
  };
}
