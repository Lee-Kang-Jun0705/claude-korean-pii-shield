// 사용설명서 탭의 글. 도구/make-tab.mjs 가 guide.en.json 으로 만든다. 직접 고치지 않는다.
'use strict';
globalThis.PG.guideRaws = globalThis.PG.guideRaws || {};
(globalThis.PG.guideRaws.en = globalThis.PG.guideRaws.en || []).push(
  '{"title":"PII Shield User Guide","pdf":"guide/en/PII-Shield-User-Guide.pdf","pages":[{"kind":"cover","title":"',
  'PII Shield User Guide","sub":"Hide the names and numbers in a document so it is safe to put into AI","list":["',
  'Install it and open the screen with /pii-shield","Drag in a document and press “Put into AI”","Press “Get mask',
  'ed document”. Put that file into AI and you are done"],"foot":"The document on screen is for practice. All nam',
  'es and numbers are made up."},{"kind":"text","label":"1","title":"Install and open","steps":["Paste the first ',
  'line below into the Claude Code input box and press Enter. If asked, answer y, then choose user.","When it fin',
  'ishes, type /pii-shield. The check screen opens.","Choose your country at the top right of the screen. The scr',
  'een language and the law used for checking switch to that country."],"code":"/plugin install pii-shield --mark',
  'etplace Lee-Kang-Jun0705/claude-korean-pii-shield\\n/pii-shield\\n/pii-shield region usa","tip":"Claude Code ins',
  'talls add-ons published on GitHub with the /plugin command, so the install line contains plugin. The third lin',
  'e makes the guard that watches what goes to AI follow the same country (korea, usa, eu, japan, china)."},{"kin',
  'd":"compare","label":"2","title":"Put in a document","imgs":[["guide/en/s01.jpg","Drag the file in"],["guide/e',
  'n/s02.jpg","Press “Put into AI”"]],"steps":["Drag the document into the box marked in red.","Press “Put into A',
  'I”."]},{"kind":"compare","label":"3","title":"Get the masked document","imgs":[["guide/en/s04.jpg","If asked, ',
  'press the “recommended” button"],["guide/en/s09.jpg","Press “Get masked document”"]],"steps":["If some places ',
  'need checking, press the button marked “recommended”, then press “Make masked document as it is”.","Press “Get',
  ' masked document”. Put this file into AI.","Automatic search can miss things. Open the masked file once before',
  ' you send it."]},{"kind":"compare","label":"Only when needed","title":"Put the original names back into the AI',
  ' answer","imgs":[["guide/en/s22.jpg","Open the tagmap"],["guide/en/s23.jpg","Paste the AI answer"]],"steps":["',
  'When you get the masked document, also press “Get tagmap”. This file holds the original names.","In the “Resto',
  're names” tab, open the tagmap, paste the AI answer, and press “Restore text”.","Never put the tagmap into AI ',
  'or send it to anyone."]}]}',
);
