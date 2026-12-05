// 사용설명서 탭의 글. 도구/make-tab.mjs 가 guide.zh.json 으로 만든다. 직접 고치지 않는다.
'use strict';
globalThis.PG.guideRaws = globalThis.PG.guideRaws || {};
(globalThis.PG.guideRaws.zh = globalThis.PG.guideRaws.zh || []).push(
  '{"title":"个人信息防护罩 使用说明","pdf":"guide/zh/个人信息防护罩-使用说明.pdf","pages":[{"kind":"cover","title":"个人信息防护罩 使用说明","sub',
  '":"遮盖文档中的姓名和号码，让文档可以放心输入 AI","list":["安装后用 /pii-shield 打开界面","把文档拖进来，点击“输入 AI”","点击“下载已遮盖的文档”。把这个文件输入 AI 就完成了"',
  '],"foot":"界面中的文档仅供练习，姓名和号码均为虚构。"},{"kind":"text","label":"1","title":"安装并打开","steps":["在 Claude Code 输入框中粘贴下面第',
  '一行，然后按 Enter。出现提问时输入 y，再选择 user。","完成后输入 /pii-shield，检查界面就会打开。","在界面右上角选择国家。界面语言和检查所依据的法律会换成该国的。"],"code":"/pl',
  'ugin install pii-shield --marketplace Lee-Kang-Jun0705/claude-korean-pii-shield\\n/pii-shield\\n/pii-shield regi',
  'on china","tip":"Claude Code 用 /plugin 命令安装发布在 GitHub 上的扩展功能，所以安装命令里有 plugin。第三行让监看传给 AI 的内容的功能也按同一个国家的标准处理。"}',
  ',{"kind":"compare","label":"2","title":"放入文档","imgs":[["guide/zh/s01.jpg","拖入文件"],["guide/zh/s02.jpg","点击“输入 A',
  'I”"]],"steps":["把文档拖到红框里。","点击“输入 AI”。"]},{"kind":"compare","label":"3","title":"下载已遮盖的文档","imgs":[["guide/zh/',
  's04.jpg","出现提问时点击“推荐”"],["guide/zh/s09.jpg","点击“下载已遮盖的文档”"]],"steps":["出现需要确认的地方时，点击标有“推荐”的按钮，再点击“按当前设置生成已遮盖的文',
  '档”。","点击“下载已遮盖的文档”，把这个文件输入 AI。","自动查找可能会漏掉内容。发送前请先打开已遮盖的文件看一遍。"]},{"kind":"compare","label":"仅在需要时","title":"把',
  '原来的姓名放回 AI 的回答","imgs":[["guide/zh/s22.jpg","打开对照表"],["guide/zh/s23.jpg","粘贴 AI 的回答"]],"steps":["下载已遮盖的文档时，也点击',
  '“下载对照表”。这个文件里记着原来的姓名。","在“还原姓名”标签页打开对照表，粘贴 AI 的回答，然后点击“还原文字”。","不要把对照表输入 AI，也不要发给别人。"]}]}',
);
