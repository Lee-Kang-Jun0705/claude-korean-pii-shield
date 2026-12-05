// 안내 글의 말 시험: 나라를 고르면 대응표 막는 글·나라 답·꼬리표가 그 나라 말(영어·일본어·중국어)로 나온다
import { expect, mock, test } from 'claude-code/testing'

const RUN = { command: 'pii-shield', origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 } } as const
const SAY = { wait: false, origin: { kind: 'composer' } } as const
// 시험용 주민등록번호(지어낸 번호): 앞 12자리에 끝자리 검사 숫자를 붙인다
function rrn(p: string): string {
  const sum = [2, 3, 4, 5, 6, 7, 8, 9, 2, 3, 4, 5].reduce((s, w, i) => s + w * Number(p[i]), 0)
  return `${p.slice(0, 6)}-${p.slice(6)}${(11 - (sum % 11)) % 10}`
}
const RRN = rrn('900101123456')
const CASES = [
  { region: 'us', table: '[DO NOT SHARE] a.tagmap.json', block: /^PII Shield: .*tagmap file/, now: /current country: United States, California/, tag: '[deleted:Korean resident registration number]' },
  { region: 'eu', table: '[DO NOT SHARE] a.tagmap.json', block: /^PII Shield: .*tagmap file/, now: /current country: European Union/, tag: '[deleted:Korean resident registration number]' },
  { region: 'jp', table: '[持出禁止] a.対応表.json', block: /^個人情報シールド: 対応表ファイルはAIが開けません/, now: /現在の国: 日本/, tag: '[削除:韓国の住民登録番号]' },
  { region: 'cn', table: '[禁止外传] a.对照表.json', block: /^个人信息防护罩: AI 无法打开对照表文件/, now: /当前国家: 中国/, tag: '[删除:韩国居民登记号码]' },
]

for (const c of CASES) {
  test(`${c.region}: 대응표 막는 글, 지금 나라 답, 꼬리표가 그 나라 말로 나온다`, async ($, on) => {
    mock.store(on, { region: c.region })
    const seen: string[] = []
    on('prompt.submit', (_, e) => { seen.push(e.text); return { text: e.text } })
    expect((await $.tool.call({ tool: 'Read', file_path: `/a/${c.table}` })).deny).toMatch(c.block)
    expect((await $.command.run({ ...RUN, args: '나라' })).text).toMatch(c.now)
    await $.prompt.submit({ text: `고객 ${RRN} 확인`, ...SAY })
    expect(seen[0]).toBe(`고객 ${c.tag} 확인`)
  })
}

test('영어 안내는 실제로 받는 명령 낱말로 안내한다', async ($, on) => {
  mock.store(on, { region: 'us' })
  expect((await $.command.run({ ...RUN, args: '나라 화성' })).text).toMatch(/unknown country: 화성.*\/pii-shield region korea\|usa\|eu\|japan\|china/)
  expect((await $.command.run({ ...RUN, args: 'off' })).text).toMatch(/guard is off.*\/pii-shield on/)
})
