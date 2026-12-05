// 이름 되살리기 실행: 대응표로 꼬리표를 원래 글자로 되돌린다 (붙여 넣은 글 또는 파일).
'use strict';
{
  const PG = globalThis.PG;

  // 대응표 파일을 열어 둔다.
  PG.app.restoreTable = async function (file, password) {
    const r = PG.app.state.restore;
    r.table = await PG.vault.unpack(new Uint8Array(await file.arrayBuffer()), password);
    r.tableName = file.name;
  };

  // 붙여 넣은 글을 되살린다 → { text, count }
  PG.app.restoreText = function (text) {
    return PG.core.restoreText(text, PG.app.state.restore.table);
  };

  // 가린 문서 파일을 되살려 같은 형식으로 내려받는다 → 되살린 조각 수
  PG.app.restoreFile = async function (file) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const doc = await PG.formats.open(file.name, bytes);
    const changed = PG.core.restoreSegments(doc.segments, PG.app.state.restore.table);
    if (!changed.length) return 0;
    const target = doc.canSaveSame ? 'same' : PG.formats.targets(doc)[0].id;
    const out = await PG.formats.save(doc, changed, target, {});
    const T = PG.i18n.t, name = PG.util.stem(file.name).replace(/\.(?:가림|masked|マスク済|已遮盖)$/, '') + '.' + T('되살림') + '.' + out.ext;
    PG.ui.download('[' + T('내보내기금지') + '] ' + name, out.bytes, out.mime);
    return changed.length;
  };
}
