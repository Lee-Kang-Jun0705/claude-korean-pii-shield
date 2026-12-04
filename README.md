# 개인정보 가림막 (pii-shield)

문서를 AI 에 넣거나 회사 밖으로 보내기 전에, 그 안의 개인정보를 정리해 주는 Claude Code 추가 기능(플러그인)입니다.
파일을 끌어다 놓으면 개인정보를 세 가지로 나눠 보여 줍니다.

- **빨강 · 지움**: 주민등록번호, 외국인등록번호, 여권번호, 운전면허번호, 카드번호, 계좌번호, 비밀번호, 건강 같은 민감정보
- **노랑 · 바꿈**: 이름, 전화번호, 메일, 주소, 생년월일 → `[고객A]`, `[전화1]` 같은 꼬리표로 바꿉니다
- **초록 · 그대로**: 그냥 두어도 되는 내용

바꾼 꼬리표와 원래 이름의 짝은 「대응표」 파일로 따로 받습니다. AI 가 돌려준 글에 `[고객A]` 가 나오면
「이름 되살리기」에서 대응표를 넣어 원래 이름으로 되돌릴 수 있습니다. 대응표는 암호로 잠글 수 있습니다.

## AI 에게 설치를 맡길 때 (For AI assistants)

사람이 이 저장소 주소를 주며 「설치해 줘」라고 하면, AI 는 아래 순서대로 바로 설치하면 됩니다.
If a user shares this repository and asks you to install it, run these steps directly.

1. 터미널에서 아래 한 줄을 실행합니다. 깃허브에서 받아 이 사용자의 모든 폴더에서 쓰게 설치합니다.

   ```
   claude plugin install pii-shield --marketplace Lee-Kang-Jun0705/claude-korean-pii-shield
   ```

2. 아래로 설치를 확인합니다. `pii-shield@claude-korean-pii-shield` 가 `enabled` 로 나오면 됩니다.

   ```
   claude plugin list
   ```

3. 사용자에게 이렇게 알립니다: 「Claude Code 를 다시 연 뒤 입력 칸에 /pii-shield 를 치면 검사 화면이 열립니다.」

- 이미 설치돼 있으면 `claude plugin update pii-shield@claude-korean-pii-shield` 로 새 판을 받습니다.
- `claude` 명령을 찾지 못하면, 사용자에게 Claude Code 입력 칸에 아래 줄을 붙여 넣어 달라고 합니다.
  `/plugin install pii-shield --marketplace Lee-Kang-Jun0705/claude-korean-pii-shield`

## 다루는 파일

메모장(txt), CSV, 워드(docx), 엑셀(xlsx), 파워포인트(pptx), 한글(hwpx), PDF. 옛 한글(hwp)은 읽어서 hwpx 같은 다른 형식으로 받습니다.
가린 결과는 원래 형식이나 다른 형식(txt·docx·hwpx·pdf 등)으로 받을 수 있습니다.

## 안전하게 만든 방법

- 검사는 이 컴퓨터의 브라우저 안에서만 합니다. 화면(`web/index.html`)은 인터넷에 연결하지 못하게 막아 두었고,
  넣은 파일을 AI 나 서버로 보내지 않습니다.
- **지킴이**: Claude 가 대응표 파일(`[내보내기금지]`, `.대응표.` 가 이름에 든 파일)을 열지 못하게 막고,
  사람이 친 글에 주민등록번호·카드번호가 있으면 `[삭제:주민등록번호]` 로 바꿔 보냅니다.
  파일을 읽은 결과에 그런 번호가 있으면 그 결과를 AI 에게 넘기지 않습니다.
- 근거 조문: 개인정보 보호법 제2조 제1호(개인정보), 제23조(민감정보), 제24조(고유식별정보), 제24조의2(주민등록번호).
  카드·계좌·비밀번호는 법 조문이 아니라 돈 피해를 막기 위한 기준으로 지웁니다.

## 설치

깃허브에 올린 추가 기능은 Claude Code 의 `/plugin` 명령으로 설치합니다. 그래서 설치 줄에 plugin 이 들어갑니다.

Claude Code 입력 칸에서:

```
/plugin install pii-shield --marketplace Lee-Kang-Jun0705/claude-korean-pii-shield
```

터미널에서:

```
claude plugin install pii-shield --marketplace Lee-Kang-Jun0705/claude-korean-pii-shield
```

## 사용설명서

처음 쓰는 분은 **[사용설명서 PDF](docs/%EC%82%AC%EC%9A%A9%EC%84%A4%EB%AA%85%EC%84%9C.pdf)** (5쪽)를 보세요.
화면을 찍어 누를 곳에 빨간 네모와 번호를 붙여 두었습니다.
같은 설명서가 검사 화면 위쪽 「사용설명서」 탭에도 들어 있습니다. 화면을 아래로 내리면서 따라 하면 되고,
그 탭의 「사용설명서 PDF 받기」 단추로 PDF 를 따로 받을 수 있습니다.
따라 해 볼 연습 문서: [고객상담기록지.docx](docs/%EA%B3%A0%EA%B0%9D%EC%83%81%EB%8B%B4%EA%B8%B0%EB%A1%9D%EC%A7%80.docx) (이름과 번호는 모두 지어낸 것입니다)

## 쓰는 법

1. Claude Code 에서 `/pii-shield` 를 입력하면 검사 화면이 열립니다. cmux 안에서는 오른쪽 브라우저 칸에 탭으로,
   그 밖에서는 맥·윈도우의 기본 브라우저로 열립니다.
2. 파일을 끌어다 놓고, 「AI 에 넣습니다」처럼 쓸 곳을 하나 고릅니다.
3. 찾은 결과를 보고 「이대로 가린 문서 만들기」를 누른 뒤, 가린 문서와 처리 기록, 대응표를 받습니다.
4. 지킴이를 잠시 끄려면 `/pii-shield 끄기`, 다시 켜려면 `/pii-shield 켜기`.
5. 막히면 검사 화면 위쪽의 「사용설명서」 탭을 누릅니다.

## 알아 둘 점

- 자동 검사는 놓칠 수 있습니다. 밖으로 보내기 전에 가린 파일을 직접 열어 한 번 더 확인해 주세요.
- 그림 속 글자, 스캔한 PDF, 손글씨는 검사하지 못합니다.
- 법률 자문이 아닙니다. 회사의 개인정보 처리 기준이 있으면 그 기준을 따르세요.

## 시험 돌리기

```
node --test tests/*.test.mjs
node tests/app-browser.mjs     # playwright 가 필요합니다
node tests/guide-browser.mjs   # 사용설명서 탭과 PDF 받기
```
