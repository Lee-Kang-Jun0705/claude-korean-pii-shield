// 처리 기록 만들기: 어디에서 어떤 종류를 지웠는지·바꿨는지 적은 글 파일. 지운 값 자체는 적지 않는다.
'use strict';
{
  const PG = globalThis.PG;
  const T = PG.i18n.t;
  const PURPOSE = { inside: '회사 안에서만 봄', outside: '회사 밖으로 보냄', ai: 'AI 에 넣음' };

  function pad(n) { return String(n).padStart(2, '0'); }
  function now() {
    const d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  function docLines(it) {
    const c = it.applied.counts;
    const lines = ['', '■ ' + it.name, '  ' + T('지움 {0}, 바꿈 {1}, 그대로 {2}', c.delete, c.mask, c.keep)];
    it.applied.log.forEach((row) => {
      lines.push('  ' + T(row.where) + '\t' + T(row.kindLabel) + '\t' + T(row.action) + (row.tag ? '\t' + row.tag : ''));
    });
    return lines;
  }

  function regionLine(id) {
    const r = PG.core.regions[id] || PG.core.regions.kr;
    return T(r.name) + ' ' + T(r.law);
  }

  PG.app.logFile = function (st) {
    let lines = [
      T('개인정보 가림막 처리 기록'),
      T('만든 때: {0}', now()),
      T('쓰는 곳: {0}', T(PURPOSE[st.purpose] || '')),
      T('따른 법: {0}', regionLine(st.region)),
      T('이 기록에는 지운 값이나 바꾸기 전 글자를 적지 않습니다.'),
      T('자동 검사는 놓칠 수 있습니다. 내보내기 전에 사람이 한 번 더 확인해야 합니다.'),
    ];
    st.items.forEach((it) => { lines = lines.concat(docLines(it)); });
    return PG.util.encodeText(lines.join('\r\n') + '\r\n', true);
  };
}
