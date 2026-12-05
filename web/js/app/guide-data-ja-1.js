// 사용설명서 탭의 글. 도구/make-tab.mjs 가 guide.ja.json 으로 만든다. 직접 고치지 않는다.
'use strict';
globalThis.PG.guideRaws = globalThis.PG.guideRaws || {};
(globalThis.PG.guideRaws.ja = globalThis.PG.guideRaws.ja || []).push(
  '{"title":"個人情報シールド 使い方ガイド","pdf":"guide/ja/個人情報シールド-使い方ガイド.pdf","pages":[{"kind":"cover","title":"個人情報シールド 使い方',
  'ガイド","sub":"文書の中の名前や番号を隠して、AIに入れても大丈夫な形にします","list":["インストールして /pii-shield で画面を開きます","文書をドラッグして「AIに入力します」を押します',
  '","「マスク済文書をダウンロード」を押します。このファイルをAIに入れれば完了です"],"foot":"画面の文書は練習用です。名前や番号はすべて架空のものです。"},{"kind":"text","label":"1',
  '","title":"インストールして開く","steps":["Claude Codeの入力欄に下の1行目を貼り付けてEnterを押します。確認が出たらyを押し、次にuserを選びます。","終わったら /pii-sh',
  'ield と入力します。検査画面が開きます。","画面右上で国を選びます。画面の言葉と、検査で従う法律がその国のものに変わります。"],"code":"/plugin install pii-shield --marke',
  'tplace Lee-Kang-Jun0705/claude-korean-pii-shield\\n/pii-shield\\n/pii-shield region japan","tip":"Claude CodeはGi',
  'tHubで公開された追加機能を /plugin コマンドでインストールします。そのためインストールの行に plugin が入っています。3行目は、AIに渡る内容を見張る機能も同じ国の基準に合わせます。"},{"kind"',
  ':"compare","label":"2","title":"文書を入れる","imgs":[["guide/ja/s01.jpg","ファイルをドラッグする"],["guide/ja/s02.jpg","「AIに入力',
  'します」を押す"]],"steps":["赤い枠の中に文書をドラッグします。","「AIに入力します」を押します。"]},{"kind":"compare","label":"3","title":"マスク済文書を受け取',
  'る","imgs":[["guide/ja/s04.jpg","確認を求められたら「おすすめ」を押す"],["guide/ja/s09.jpg","「マスク済文書をダウンロード」を押す"]],"steps":["確認が必',
  '要な箇所が出たら「おすすめ」と書かれたボタンを押し、「このままマスク済文書を作成」を押します。","「マスク済文書をダウンロード」を押します。このファイルをAIに入れます。","自動検出では見落とすことがあります。送る前',
  'にマスク済ファイルを一度開いて確かめてください。"]},{"kind":"compare","label":"必要なときだけ","title":"AIの回答に元の名前を戻す","imgs":[["guide/ja/s22',
  '.jpg","対応表を開く"],["guide/ja/s23.jpg","AIの回答を貼り付ける"]],"steps":["マスク済文書を受け取るとき、「対応表をダウンロード」もしておきます。元の名前が書かれたファイルで',
  'す。","「名前の復元」タブで対応表を開き、AIの回答を貼り付けてから「文章を復元」を押します。","対応表はAIに入れたり、他の人に送ったりしないでください。"]}]}',
);
