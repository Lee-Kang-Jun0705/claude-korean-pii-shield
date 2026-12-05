// 中文（简体）守护提示文字（键与 i18n-ko.ts 相同）。
import type { ko } from './i18n-ko'

export const zh: typeof ko = {
  name: '个人信息防护罩', del: '删除', sep: '、',
  noTable: '{name}: AI 无法打开对照表文件。若要还原姓名，请使用 /pii-shield 检查界面中的“还原姓名”。',
  how: '请告诉用户在 /pii-shield 检查界面中生成已遮盖的副本，并改用该文件。',
  broke: '{name}: 守护检查因错误而中断，为安全起见已拦截。如果着急，可用 /pii-shield off 暂时关闭。',
  toastBlock: '{name}: 发现 {n} 处{kinds}，未传给 AI',
  denyBlock: '{name}: 结果中有 {n} 处疑似{kinds}的内容，未传给 AI。{how}',
  toastMask: '{name}: 已删除 {n} 处{kinds}后发送',
  regionHow: '/pii-shield region korea|usa|eu|japan|china',
  regionNow: '{name}: 当前国家: {region}。如需更改，请使用 {regionHow}',
  regionBad: '{name}: 未知的国家: {arg}。{regionHow}',
  regionSet: '{name}: 已将所遵循的国家改为{region}。新打开的检查界面也将使用该国家。',
  about: '{name}: 打开文件检查界面。加上 off 或 on 可停止或开启守护，加上 region japan 之类可更改所遵循国家的法律',
  guardOff: '{name}: 已关闭守护。如需重新开启，请使用 /pii-shield on',
  guardOn: '{name}: 已开启守护。',
  opened: '{name}: 已打开检查界面。',
  openFail: '{name}: 无法打开界面。请直接用浏览器打开此文件: {path}',
  panelIntro: '把文件中的个人信息分为删除、替换、保留三类，生成遮盖后的副本。',
  panelLocal: '检查只在这台电脑的浏览器内进行，不会发送给 AI。',
  panelOpen: '打开检查界面',
  stateOn: '已开启', stateOff: '已关闭 (/pii-shield on)',
  panelGuard: '守护{state}: AI 无法打开对照表，身份证号和银行卡号也不会传给 AI。',
  panelRegion: '所遵循的国家: {region}（更改请用 /pii-shield region japan）',
  regions: { kr: '韩国（《个人信息保护法》）', us: '美国加利福尼亚州（CCPA）', eu: '欧盟（GDPR）', jp: '日本（《个人信息保护法》《个人编号法》）', cn: '中国（《个人信息保护法》）' },
  kinds: { 주민등록번호: '韩国居民登记号码', 외국인등록번호: '韩国外国人登记号码', 카드번호: '银行卡号', '중국 신분증번호': '中国身份证号', '미국 사회보장번호': '美国社会保障号', '일본 개인번호': '日本个人编号' },
}
