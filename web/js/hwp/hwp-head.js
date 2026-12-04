// 옛 한글(HWP) 읽기 (6): FileHeader 를 읽어 압축 여부를 알아내고, 암호·배포용 문서는 쉬운 안내와 함께 거절한다.
'use strict';
{
  const PG = globalThis.PG;
  const hwp = (PG.hwp = PG.hwp || {});
  const NO = {
    pw: '암호가 걸린 한글 문서는 열 수 없습니다. 한글 프로그램에서 암호를 풀고 다시 저장해 넣어 주세요.',
    dist: '배포용으로 저장된 한글 문서는 내용을 읽을 수 없습니다. 배포용이 아닌 원본 파일을 넣어 주세요.',
    drm: '보안(DRM)이 걸린 한글 문서는 열 수 없습니다. 보안을 푼 파일을 넣어 주세요.',
  };
  // 속성 비트: 0x1 압축, 0x2 암호, 0x4 배포용, 0x10 DRM, 0x100 인증서 암호, 0x400 인증서 DRM → { compressed }
  hwp.fileCheck = function (c) {
    const h = c.read('FileHeader');
    if (!h || h.length < 40 || PG.util.decode(h.subarray(0, 17)) !== 'HWP Document File') throw hwp.bad();
    const f = hwp.u32(h, 36);
    if (f & 0x102) throw PG.fail(NO.pw);
    if (f & 0x4) throw PG.fail(NO.dist);
    if (f & 0x410) throw PG.fail(NO.drm);
    return { compressed: !!(f & 0x1) };
  };
}
