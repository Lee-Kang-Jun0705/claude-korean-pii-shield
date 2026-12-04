# web/vendor — 바깥에서 가져온 파일

이 폴더의 파일은 직접 쓴 코드가 아니라 가져온 것이다. 고치지 않는다. 판을 올릴 때는 아래 표를 함께 고친다.

## pdf.js (Mozilla)

- 이름·판: pdfjs-dist 3.11.174 (일반 스크립트 빌드, `build/` 폴더)
- 내려받은 곳: https://registry.npmjs.org/pdfjs-dist/-/pdfjs-dist-3.11.174.tgz
  (npm 등록소 메타데이터의 shasum `5ff47b80f2d58c8dd0d74f615e7c6a7e7e704c4b` 와 내려받은 꾸러미의 sha1 이 같음을 확인했다)
- 꾸러미 sha256: `11402926f38e7d5c71e63f4c3fdcfcb9172afd5bd202900994cecfa8ee7a98c4`
- 라이선스: Apache-2.0 (`LICENSE` 에 원문). 원본 주소: https://github.com/mozilla/pdf.js

| 파일 | 꾸러미 안 위치 | sha256 |
|---|---|---|
| pdf.min.js | package/build/pdf.min.js | 5b5799e6f8c680663207ac5b42ee14eed2a406fa7af48f50c154f0c0b1566946 |
| pdf.worker.min.js | package/build/pdf.worker.min.js | feabdf309770ed24bba31a5467836cdc8cf639c705af27d52b585b041bb8527b |
| LICENSE | package/LICENSE | 0d542e0c8804e39aa7f37eb00da5a762149dc682d7829451287e11b938e94594 |

## cmaps.js (한국어 글꼴용 CMap 자료)

한글 PDF 는 글꼴에 따라 CMap 이 필요한데, file:// 에서는 fetch 로 파일을 읽을 수 없다. 그래서 같은 꾸러미의
`package/cmaps/` 에서 한국어에 필요한 24개(`Adobe-Korea1-*`, `KSC*`, `UniKS-*` 의 .bcmap)를 base64 로 묶은 자료 파일이다.
직접 쓴 것이 아니라 도구로 만든다: `node tests/pdf-make-cmaps.mjs <꾸러미>/package/cmaps`
(sha256 `6327d18d14d61f53323f8e427d4f057b200753ed711af9332d4ca96b3df46ca0`). CMap 원본은 Adobe 의 조건(소스·바이너리 재배포 허용, 저작권 고지 유지)을 따르므로 `LICENSE-cmaps` 에 원문을 함께 둔다
(꾸러미 `package/cmaps/LICENSE`, sha256 `aa92ab5a472974865a96fd4a4e9c13bb41bf6fe1b309cb6b8da48bc9e19839a2`).

## 쓰는 방법

- 화면은 `js/pdf/_files.js` 의 목록대로 `pdf.worker.min.js` → `pdf.min.js` → `cmaps.js` 를 일반 script 로 불러온다.
  워커 묶음을 먼저 불러 `globalThis.pdfjsWorker` 를 만들어 두면 pdf.js 가 워커를 만들지 않고 같은 곳에서 돈다.
- pdf.js 설정은 `js/pdf/pdflib.js` 에서 한다 (CMap 은 자료 파일에서 주고, `useWorkerFetch: false`, `isEvalSupported: false`).
- 표준 글꼴 자료(standard_fonts)는 넣지 않았다. 글꼴이 들어 있지 않은 PDF 는 시스템 글꼴로 대신 그리며, 이때 pdf.js 가 경고를 낼 수 있다(`verbosity: 0` 으로 숨겨 둠).
