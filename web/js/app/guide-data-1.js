// 사용설명서 탭의 글. 도구/make-tab.mjs 가 guide.json 으로 만든다. 직접 고치지 않는다.
'use strict';
(globalThis.PG.guideRaw = globalThis.PG.guideRaw || []).push(
  '{"title":"개인정보 가림막 사용설명서","pages":[{"kind":"cover","title":"개인정보 가림막 사용설명서","sub":"문서 속 이름과 번호를 가려서 AI 에 넣어도 되',
  '게 만듭니다","list":["설치하고 /pii-shield 로 화면을 엽니다","문서를 끌어다 놓고 「AI 에 넣습니다」를 누릅니다","「가린 문서 받기」를 누릅니다. 이 파일을 AI 에 넣으면 ',
  '끝입니다"],"foot":"화면 속 문서는 연습용입니다. 이름과 번호는 모두 지어낸 것입니다."},{"kind":"text","label":"1","title":"설치하고 열기","steps":["',
  'Claude Code 입력 칸에 아래 첫째 줄을 붙여 넣고 Enter 를 누릅니다. 묻는 말이 나오면 y, 그다음 user 를 고릅니다.","다 되면 /pii-shield 를 입력합니다. 검사 화면',
  '이 열립니다."],"code":"/plugin install pii-shield --marketplace Lee-Kang-Jun0705/claude-korean-pii-shield\\n/pii-shi',
  'eld","tip":"Claude Code 는 깃허브에 올린 추가 기능을 /plugin 명령으로 설치합니다. 그래서 설치 줄에 plugin 이 들어갑니다."},{"kind":"compare","la',
  'bel":"2","title":"문서 넣기","imgs":[["guide/s01.jpg","파일을 끌어다 놓기"],["guide/s02.jpg","「AI 에 넣습니다」 누르기"]],"steps":[',
  '"빨간 네모 칸에 문서를 끌어다 놓습니다.","「AI 에 넣습니다」를 누릅니다."]},{"kind":"compare","label":"3","title":"가린 문서 받기","imgs":[["gui',
  'de/s04.jpg","물어보면 「추천」 누르기"],["guide/s09.jpg","「가린 문서 받기」 누르기"]],"steps":["확인이 필요한 곳이 나오면 「추천」 단추를 누르고, 「이대로 가',
  '린 문서 만들기」를 누릅니다.","「가린 문서 받기」를 누릅니다. 이 파일을 AI 에 넣으면 됩니다.","자동으로 찾다가 놓칠 수 있습니다. 보내기 전에 가린 파일을 한 번 열어 보세요."]},{"',
  'kind":"compare","label":"필요할 때만","title":"AI 답에 원래 이름 다시 넣기","imgs":[["guide/s22.jpg","대응표 열기"],["guide/s23.jp',
  'g","AI 답 붙여 넣기"]],"steps":["가린 문서를 받을 때 「대응표 받기」도 해 둡니다. 원래 이름이 적힌 파일입니다.","「이름 되살리기」 탭에서 대응표를 열고, AI 답을 붙여 넣은',
  ' 뒤 「글 되살리기」를 누릅니다.","대응표는 AI 에 넣거나 남에게 보내지 마세요."]}]}',
);
