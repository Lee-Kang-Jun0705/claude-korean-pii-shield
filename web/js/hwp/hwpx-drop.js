// HWPX 정리 (2): 항목을 ZIP 에서 빼고, 그 항목을 가리키던 목록 파일의 줄도 뺀다.
'use strict';
{
  const PG = globalThis.PG;
  const hwp = (PG.hwp = PG.hwp || {});
  const txt = (f) => PG.util.decode(f.data);

  // 목록 파일(content.hpf, META-INF)에서 빠진 항목을 가리키는 줄을 뺀다
  function dropRefs(files, name) {
    const esc = name.replace(/[^\w]/g, '\\$&');
    const one = new RegExp('<[^<>]*' + esc + '[^<>]*/>', 'g');
    const pair = new RegExp('<rdf:Description[^>]*' + esc + '[^>]*>[\\s\\S]*?</rdf:Description>', 'g');
    files.filter((f) => /^META-INF\/|\.hpf$/i.test(f.name)).forEach((f) => {
      const s = txt(f), n = s.replace(pair, '').replace(one, '');
      if (n !== s) f.data = PG.util.encode(n);
    });
  }
  // 이름이 re 에 맞는 항목을 ZIP 에서 빼고 목록 파일에서도 뺀다 → 뺀 개수
  hwp.drop = function (files, re) {
    const gone = files.filter((f) => re.test(f.name));
    gone.forEach((g) => { files.splice(files.indexOf(g), 1); dropRefs(files, g.name); });
    return gone.length;
  };
}
