// 어떤 파일인지 가리기: 확장자보다 파일 앞머리(바이트)를 먼저 본다.
'use strict';
{
  const PG = globalThis.PG;
  const has = PG.util.has;
  const ZIP_EXT = { docx: 'docx', docm: 'docx', xlsx: 'xlsx', xlsm: 'xlsx', pptx: 'pptx', pptm: 'pptx', hwpx: 'hwpx' };

  PG.UNSUPPORTED = {
    'legacy-office': '옛 형식(.doc · .xls · .ppt) 파일은 열 수 없습니다. 프로그램에서 「다른 이름으로 저장」으로 새 형식(.docx · .xlsx · .pptx)으로 바꿔서 넣어 주세요.',
    'unknown-zip': '어떤 문서인지 알 수 없는 압축 파일입니다. 문서 파일을 직접 넣어 주세요.',
    unknown: '글을 읽을 수 없는 파일입니다. PDF · 엑셀 · 한글 · PPT · 워드 · 메모장 파일을 넣어 주세요.',
    empty: '내용이 없는 빈 파일입니다.',
  };

  // 글 파일인지: 앞 4000바이트에 0 바이트가 없으면 글로 본다 (UTF-16 은 BOM 으로 먼저 가린다).
  function looksText(b) {
    if (has(b, [0xff, 0xfe]) || has(b, [0xfe, 0xff])) return true;
    const n = Math.min(b.length, 4000);
    for (let i = 0; i < n; i++) if (b[i] === 0) return false;
    return true;
  }

  PG.detect = function (name, bytes) {
    const e = PG.util.extOf(name);
    if (!bytes || !bytes.length) return 'empty';
    if (has(bytes, [0x25, 0x50, 0x44, 0x46])) return 'pdf';
    if (has(bytes, [0x50, 0x4b, 0x03, 0x04])) return ZIP_EXT[e] || 'unknown-zip';
    if (has(bytes, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])) return e === 'hwp' ? 'hwp' : 'legacy-office';
    if (looksText(bytes)) return e === 'csv' || e === 'tsv' ? 'csv' : 'txt';
    return 'unknown';
  };
}
