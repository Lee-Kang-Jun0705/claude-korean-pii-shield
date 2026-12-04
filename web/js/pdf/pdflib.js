// pdf.js 불러오기 설정: 워커·네트워크 없이(file:// 에서도) 열고, 한글 CMap 은 자료 파일(PG_CMAPS)에서 준다.
'use strict';
{
  const PG = globalThis.PG;
  PG.pdf = PG.pdf || {};

  // pdf.js 가 CMap 을 달라고 할 때 부르는 곳. fetch 를 쓰지 않고 vendor/cmaps.js 의 자료를 푼다.
  class CMapFromData {
    async fetch(arg) {
      const b64 = (globalThis.PG_CMAPS || {})[arg.name];
      if (!b64) throw new Error('CMap 자료가 없습니다: ' + arg.name);
      const bin = atob(b64);
      const u8 = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      return { cMapData: u8, compressionType: 1 };
    }
  }

  // 바이트 → pdf.js 문서. 원본 바이트는 복사해서 넘긴다(pdf.js 가 넘겨받은 배열을 비우기 때문).
  PG.pdf.load = async function (bytes) {
    const lib = globalThis.pdfjsLib;
    if (!lib) throw PG.fail('PDF 를 읽는 도구를 불러오지 못했습니다. 화면을 새로 고쳐 주세요.');
    const task = lib.getDocument({
      data: bytes.slice(), CMapReaderFactory: CMapFromData, useWorkerFetch: false, isEvalSupported: false, verbosity: 0,
    });
    try {
      return await task.promise;
    } catch (e) {
      if (e && e.name === 'PasswordException') throw PG.fail('암호가 걸린 PDF 입니다. 암호를 푼 파일을 넣어 주세요.');
      if (e && (e.name === 'InvalidPDFException' || e.name === 'MissingPDFException')) throw PG.fail('PDF 파일이 손상되었거나 PDF 가 아닙니다.');
      throw e;
    }
  };
}
