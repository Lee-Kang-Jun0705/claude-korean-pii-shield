// HWPX 같은 형식으로 저장: 바뀐 문단의 글자 조각만 고치고, 본문 밖에 남은 원래 글자도 정리한다.
'use strict';
{
  const PG = globalThis.PG;
  const hwp = (PG.hwp = PG.hwp || {});

  // 자리(from~to)마다 새 XML 을 끼워 넣은 글자
  function splice(xml, list) {
    let out = '', at = 0;
    list.sort((a, b) => a.from - b.from).forEach((r) => { out += xml.slice(at, r.from) + r.xml; at = r.to; });
    return out + xml.slice(at);
  }
  // 바뀐 조각마다: 파일별 고칠 자리(repl)와 다른 곳에서 찾아 바꿀 [원래, 바꾼] 글자(pairs)
  function collect(doc, m) {
    const repl = {}, pairs = [];
    doc.segments.forEach((seg) => {
      const ch = m[seg.id];
      if (!ch || ch.text === seg.text) return;
      doc.internal.targets[seg.id].forEach((t) => { (repl[t.pi] = repl[t.pi] || []).push(...hwp.plan(t, ch)); });
      pairs.push(...hwp.pairs(seg.text, ch));
    });
    return { repl: repl, pairs: pairs };
  }
  // mimetype 항목은 맨 앞에, 압축하지 않고 둔다
  function mimeFirst(files) {
    const i = files.findIndex((f) => f.name === 'mimetype');
    if (i < 0) return files;
    const mt = files.splice(i, 1)[0];
    mt.stored = true;
    return [mt].concat(files);
  }

  hwp.saveSame = async function (doc, changed) {
    const inter = doc.internal, m = PG.formats.changedMap(changed), c = collect(doc, m);
    const files = inter.entries.map((e) => ({ name: e.name, data: e.data, stored: e.stored }));
    inter.parts.forEach((pt, pi) => {
      const xml = hwp.scrub(splice(pt.xml, c.repl[pi] || []), c.pairs);
      if (xml !== pt.xml) files.find((f) => f.name === pt.name).data = PG.util.encode(xml);
    });
    const finals = doc.segments.map((s) => (m[s.id] ? Object.assign({}, s, { text: m[s.id].text }) : s));
    const warnings = hwp.clean(files, finals);
    return { bytes: await PG.zip.write(mimeFirst(files)), ext: 'hwpx', mime: PG.MIME.hwpx, warnings: warnings };
  };
}
