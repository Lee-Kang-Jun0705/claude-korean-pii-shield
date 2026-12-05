// 화면 말 바꾸기(1) 사전 찾기: 한국어 원문이 열쇠다. 사전에 없으면 한국어를 그대로 둔다.
'use strict';
{
  const PG = (globalThis.PG = globalThis.PG || {});
  const LANG = { kr: 'ko', us: 'en', eu: 'en', jp: 'ja', cn: 'zh' };
  const dict = { en: {}, ja: {}, zh: {} }, pats = {}, HAN = /[가-힣]/, has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  // 통째로 없으면 큰 경계(줄·문장·가운뎃점)부터, 그다음 숫자·문장부호 경계로 잘라 조각마다 다시 찾는다. LONG 자보다 긴 글은 자리표시 맞추기를 건너뛴다(정규식이 멈추지 않게)
  const LONG = 160, SEP = /(\d[\d,.:/-]*|[·:,;()[\]「」『』…/\n\t]+|\s{2,})/, CUTS = [/(:\s+)/, /(\s+·\s+)/, /(\n+)/, /(?<=[.?!。])(\s+)/, SEP];

  const fill = (s, args) => s.replace(/\{(\d)\}/g, (m, i) => (args[i] != null ? String(args[i]) : m)), esc = (p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function compile(lang) {   // {0} 이 든 열쇠를 정규식으로 바꿔 둔다. 고정 글자가 긴 것부터 맞춘다.
    const bare = (k) => k.replace(/\{\d\}/g, '').length;
    const keys = Object.keys(dict[lang]).filter((k) => /\{\d\}/.test(k)).sort((a, b) => bare(b) - bare(a) || a.split('{').length - b.split('{').length);
    return (pats[lang] = keys.map((k) => {
      const ids = [], src = k.split(/(\{\d\})/).map((p) => (/^\{\d\}$/.test(p) ? (ids.push(+p[1]), '([\\s\\S]+?)') : esc(p))).join('');
      return { re: new RegExp('^' + src + '$'), ids: ids, out: dict[lang][k] };
    }));
  }

  function word(d, s) {   // 앞뒤 빈칸은 그대로 두고 가운데만 찾는다
    const core = s.trim(), at = s.indexOf(core);
    return core && has(d, core) ? s.slice(0, at) + d[core] + s.slice(at + core.length) : null;
  }

  function look(lang, s, deep) {
    const d = dict[lang];
    if (!HAN.test(s) || has(d, s)) return has(d, s) ? d[s] : s;
    const w = word(d, s);
    if (w != null) return w;
    for (const p of pats[lang] || compile(lang)) {
      const m = deep < 6 && s.length <= LONG && p.re.exec(s), args = [];
      if (!m) continue;
      p.ids.forEach((id, j) => { args[id] = look(lang, m[j + 1], deep + 1); });
      return fill(p.out, args);
    }
    const p = CUTS.map((c) => s.split(c)).find((x) => x.length > 1) || [s];
    return p.length > 1 ? p.map((x) => (HAN.test(x) ? look(lang, x, deep + 1) : x)).join('') : s;
  }

  PG.i18n = {
    lang: 'ko',
    langOf: (region) => LANG[region] || 'ko',
    add: function (lang, o) { Object.assign(dict[lang], o); delete pats[lang]; },
    t: function (s, ...args) {   // t('확인이 필요한 곳 {0}', n): 고른 말로 바꾸고 자리표시를 채운다
      if (typeof s !== 'string') return s;
      const r = PG.i18n.lang === 'ko' || !dict[PG.i18n.lang] ? s : look(PG.i18n.lang, s, 0);
      return args.length ? fill(r, args) : r;
    },
  };
}
