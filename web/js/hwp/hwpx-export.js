// HWPX 로 내보내기: 조각 목록의 글자를 문단으로 옮겨 담은 새 HWPX 를 만든다. 틀은 hwpx-tpl1·2.js (스킬 templates/base).
'use strict';
{
  const PG = globalThis.PG;
  const hwp = (PG.hwp = PG.hwp || {});
  const TAB = '<hp:tab width="4000" leader="0" type="1"/>';

  function fromB64(s) {
    const bin = atob(s), u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return u;
  }
  // 한 줄 → <hp:t> 요소 (탭·줄바꿈은 요소로 바꾼다)
  function tEl(line) {
    if (!line) return '<hp:t/>';
    const s = PG.xml.esc(line.replace(/\r\n?/g, '\n')).replace(/\t/g, TAB).replace(/\n/g, '<hp:lineBreak/>');
    return '<hp:t>' + s + '</hp:t>';
  }
  function para(line, id) {
    const at = ' paraPrIDRef="0" styleIDRef="0" pageBreak="0" columnBreak="0" merged="0"';
    return '  <hp:p id="' + id + '"' + at + '>\n    <hp:run charPrIDRef="0">' + tEl(line) + '</hp:run>\n  </hp:p>\n';
  }
  // 틀의 section0.xml: 첫 줄은 틀의 첫 문단(쪽 설정이 든 문단)에, 나머지는 새 문단으로 덧붙인다
  hwp.buildSection = function (xml, lines) {
    const first = lines.length ? tEl(lines[0]) : '<hp:t/>';
    const rest = lines.slice(1).map((l, i) => para(l, 2000000001 + i)).join('');
    return xml.replace('<hp:t/>', () => first).replace('</hs:sec>', () => rest + '</hs:sec>');
  };

  PG.formats.registerExporter('hwpx', async function (doc, finals) {
    const by = {};
    (await PG.zip.read(fromB64(hwp.TPL.join('')))).forEach((e) => { by[e.name] = e.data; });
    const lines = PG.util.toLines(finals);
    by['Contents/section0.xml'] = PG.util.encode(hwp.buildSection(PG.util.decode(by['Contents/section0.xml']), lines));
    by['Preview/PrvText.txt'] = PG.util.encode(hwp.preview(finals));
    const order = ['version.xml', 'Contents/header.xml', 'Contents/section0.xml', 'Contents/content.hpf', 'Preview/PrvText.txt',
      'settings.xml', 'META-INF/container.xml', 'META-INF/container.rdf', 'META-INF/manifest.xml'];
    const files = [{ name: 'mimetype', data: PG.util.encode('application/hwp+zip'), stored: true }];
    order.forEach((n) => files.push({ name: n, data: by[n] }));
    const warnings = ['글자만 문단으로 옮겨 담습니다. 표·그림·글자 모양은 따라가지 않습니다.'];
    return { bytes: await PG.zip.write(files), ext: 'hwpx', mime: PG.MIME.hwpx, warnings: warnings };
  });
}
