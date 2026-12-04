// 기본 묶음의 파일 목록 (이 순서로 불러온다)
(globalThis.PG_FILES = globalThis.PG_FILES || []).push(
  'base/pg.js', 'base/xml.js', 'base/crc.js', 'base/zipread.js', 'base/ziphead.js', 'base/zipwrite.js',
  'base/detect.js', 'base/textcodec.js', 'base/formats.js', 'base/txt.js', 'base/csvparse.js', 'base/csv.js'
);
