// English guard messages (same keys as i18n-ko.ts).
import type { ko } from './i18n-ko'

export const en: typeof ko = {
  name: 'PII Shield', del: 'deleted', sep: ', ',
  noTable: '{name}: the AI cannot open a tagmap file. To restore names, use Restore names in the /pii-shield check screen.',
  how: 'Tell the user to make a masked copy in the /pii-shield check screen and to use that file instead.',
  broke: '{name}: the guard check stopped on an error, so access was blocked for safety. If you are in a hurry, turn it off for a while with /pii-shield off.',
  toastBlock: '{name}: found {kinds} in {n} place(s) and did not pass it to the AI',
  denyBlock: '{name}: the result has {n} value(s) that look like {kinds}, so it was not passed on. {how}',
  toastMask: '{name}: removed {kinds} in {n} place(s) and sent the rest',
  regionHow: '/pii-shield region korea|usa|eu|japan|china',
  regionNow: '{name}: current country: {region}. To change it, use {regionHow}',
  regionBad: '{name}: unknown country: {arg}. {regionHow}',
  regionSet: '{name}: the country to follow is now {region}. The check screen you open next will use it too.',
  about: '{name}: open the file check screen. Add off or on to stop or start the guard, or add region japan to change the country whose law applies',
  guardOff: '{name}: the guard is off. To turn it back on, use /pii-shield on',
  guardOn: '{name}: the guard is on.',
  opened: '{name}: opened the check screen.',
  openFail: '{name}: could not open the screen. Please open this file in a browser yourself: {path}',
  panelIntro: 'Makes a masked copy of a file, sorting the personal data in it into delete, replace, or keep as is.',
  panelLocal: 'Checking runs only in the browser on this computer and nothing is sent to the AI.',
  panelOpen: 'Open check screen',
  stateOn: 'on', stateOff: 'off (/pii-shield on)',
  panelGuard: 'Guard {state}: the AI cannot open the tagmap, and ID numbers and card numbers are not passed to the AI.',
  panelRegion: 'Country: {region} (to change it, /pii-shield region japan)',
  regions: { kr: 'South Korea (PIPA)', us: 'United States, California (CCPA)', eu: 'European Union (GDPR)', jp: 'Japan (APPI and My Number Act)', cn: 'China (PIPL)' },
  kinds: { 주민등록번호: 'Korean resident registration number', 외국인등록번호: 'Korean alien registration number', 카드번호: 'card number', '중국 신분증번호': 'Chinese national ID number', '미국 사회보장번호': 'US Social Security number', '일본 개인번호': 'Japanese My Number' },
}
