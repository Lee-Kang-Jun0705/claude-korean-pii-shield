// 日本語のガード案内文（キーは i18n-ko.ts と同じ）。
import type { ko } from './i18n-ko'

export const ja: typeof ko = {
  name: '個人情報シールド', del: '削除', sep: '、',
  noTable: '{name}: 対応表ファイルはAIが開けません。名前を元に戻すには、/pii-shield の検査画面にある「名前を元に戻す」を使ってください。',
  how: 'ユーザーに、/pii-shield の検査画面で伏せ字にしたコピーを作り、そのファイルを使うよう案内してください。',
  broke: '{name}: ガードの検査がエラーで止まったため、安全のためにブロックしました。急ぐ場合は /pii-shield off で一時的に止められます。',
  toastBlock: '{name}: {kinds}が{n}か所あったため、AIには渡しませんでした',
  denyBlock: '{name}: 結果に{kinds}と思われる値が{n}か所あったため、渡しませんでした。{how}',
  toastMask: '{name}: {kinds}を{n}か所削除して送信しました',
  regionHow: '/pii-shield region korea|usa|eu|japan|china',
  regionNow: '{name}: 現在の国: {region}。変更するには {regionHow}',
  regionBad: '{name}: 不明な国です: {arg}。{regionHow}',
  regionSet: '{name}: 従う国を{region}に変更しました。新しく開く検査画面もこの国で開きます。',
  about: '{name}: ファイル検査画面を開きます。off・on を付けるとガードを止める・動かす、region japan のように付けると従う国の法律を変えます',
  guardOff: '{name}: ガードを止めました。再開するには /pii-shield on',
  guardOn: '{name}: ガードを有効にしました。',
  opened: '{name}: 検査画面を開きました。',
  openFail: '{name}: 画面を開けませんでした。次のファイルをブラウザで直接開いてください: {path}',
  panelIntro: 'ファイル内の個人情報を、削除・置換・そのまま、に分けて伏せたコピーを作ります。',
  panelLocal: '検査はこのパソコンのブラウザの中だけで行い、AIには送りません。',
  panelOpen: '検査画面を開く',
  stateOn: '有効', stateOff: '無効 (/pii-shield on)',
  panelGuard: 'ガード{state}: 対応表はAIが開けず、本人確認の番号やカード番号はAIに渡りません。',
  panelRegion: '従う国: {region}（変更は /pii-shield region japan）',
  regions: { kr: '韓国（個人情報保護法）', us: '米国カリフォルニア州（CCPA）', eu: '欧州連合（GDPR）', jp: '日本（個人情報保護法・マイナンバー法）', cn: '中国（個人情報保護法）' },
  kinds: { 주민등록번호: '韓国の住民登録番号', 외국인등록번호: '韓国の外国人登録番号', 카드번호: 'カード番号', '중국 신분증번호': '中国の身分証番号', '미국 사회보장번호': '米国の社会保障番号', '일본 개인번호': '日本の個人番号（マイナンバー）' },
}
