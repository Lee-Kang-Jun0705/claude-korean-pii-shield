// 형식 등록부: 파일을 「조각(segment) 목록」으로 열고, 고친 조각을 다시 파일로 만든다. (약속은 CONTRACT.md)
'use strict';
{
  const PG = globalThis.PG;
  const adapters = {};
  const exporters = {};
  const LABELS = { txt: '메모장 (txt)', docx: '워드 (docx)', xlsx: '엑셀 (xlsx)', hwpx: '한글 (hwpx)', pdf: 'PDF' };

  function changedMap(changed) { const m = {}; (changed || []).forEach((c) => { m[c.segId] = c; }); return m; }
  async function open(name, bytes) {
    const fmt = PG.detect(name, bytes);
    const a = adapters[fmt];
    if (!a) throw PG.fail(PG.UNSUPPORTED[fmt] || fmt + ' 형식은 아직 지원하지 않습니다.');
    const doc = await a.open(name, bytes);
    doc.warnings = doc.warnings || [];
    if (!doc.segments.length) doc.warnings.push('읽을 수 있는 글자가 없습니다. 그림으로만 된 문서(스캔본)일 수 있습니다.');
    return doc;
  }

  // 고친 글자를 반영한 조각 목록 (새 형식으로 내보낼 때 쓴다)
  function finalSegments(doc, changed) {
    const m = changedMap(changed);
    return doc.segments.map((s) => (m[s.id] ? Object.assign({}, s, { text: m[s.id].text }) : s));
  }

  // target: 'same'(원래 형식) | 'txt' | 'docx' | 'xlsx' | 'hwpx' | 'pdf' → { bytes, ext, mime, warnings }
  async function save(doc, changed, target, opts) {
    if (target === 'same') {
      const a = adapters[doc.format];
      if (!a || !doc.canSaveSame || !a.saveSame) throw PG.fail('이 파일은 원래 형식으로 저장할 수 없습니다. 다른 형식을 골라 주세요.');
      return a.saveSame(doc, changed || [], opts || {});
    }
    if (!exporters[target]) throw PG.fail(target + ' 형식으로는 아직 내보낼 수 없습니다.');
    return exporters[target](doc, finalSegments(doc, changed), opts || {});
  }

  // 이 문서를 내려받을 수 있는 형식 목록: [{ id, label }]
  function targets(doc) {
    const list = doc.canSaveSame ? [{ id: 'same', label: '원래 형식 그대로 (' + doc.ext + ')' }] : [];
    Object.keys(LABELS).forEach((id) => { if (exporters[id] && !(doc.canSaveSame && doc.ext === id)) list.push({ id: id, label: LABELS[id] }); });
    return list;
  }

  PG.formats = {
    adapters: adapters, exporters: exporters, open: open, save: save, targets: targets, changedMap: changedMap,
    register: (a) => { adapters[a.id] = a; },
    registerExporter: (id, fn) => { exporters[id] = fn; },
  };
}
