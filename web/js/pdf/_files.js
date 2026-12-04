// PDF 묶음의 파일 목록 (이 순서로 불러온다). 브라우저에서만 pdf.js 와 한글 CMap 자료를 먼저 불러온다.
(globalThis.PG_FILES = globalThis.PG_FILES || []);
if (typeof document !== 'undefined') {
  // 워커 묶음을 먼저 불러 두면 pdf.js 가 워커 없이 같은 곳에서 돈다 (file:// 에서는 워커를 만들 수 없다)
  globalThis.PG_FILES.push('../vendor/pdf.worker.min.js', '../vendor/pdf.min.js', '../vendor/cmaps.js');
}
globalThis.PG_FILES.push(
  'pdf/pdfwrite.js', 'pdf/pdflines.js', 'pdf/pdfcover.js', 'pdf/pdfink.js', 'pdf/pdfwrap.js', 'pdf/pdflib.js',
  'pdf/pdfopen.js', 'pdf/pdflabel.js', 'pdf/pdfpage.js', 'pdf/pdfsave.js', 'pdf/pdfexport.js', 'pdf/pdfreg.js'
);
