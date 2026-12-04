// PDF 형식을 형식 등록부에 올린다.
'use strict';
{
  const PG = globalThis.PG;
  PG.formats.register({ id: 'pdf', open: PG.pdf.open, saveSame: PG.pdf.saveSame });
  PG.formats.registerExporter('pdf', PG.pdf.exporter);
}
