// 개인정보 가림막 mod: 검사 화면을 열고(cmux 탭 또는 기본 브라우저), 옆 패널과 /pii-shield 명령과 지킴이를 단다.
import type { Register } from 'claude-code'

import { isGuardOn, registerGuard } from './guard'
import { openScreen, pagePath } from './open'
import { getRegion, regionCommand, regionName } from './region'

const PANE = 'pii-shield'
const TITLE = '개인정보 가림막'
const ABOUT = `${TITLE}: 파일 검사 화면 열기. 끄기·켜기를 붙이면 지킴이를 멈추거나 켜고, 나라 일본처럼 붙이면 따를 나라의 법을 바꾼다`

export const register: Register = on => {
  registerGuard(on)

  on('session.start', async ($, e, next) => {
    await $.command.register({ name: PANE, description: ABOUT })
    // cmux 안이면 오른쪽 브라우저 칸에 탭으로 열고, 밖이면 옆 패널에 여는 단추를 둔다.
    if (e.isInteractive && !(await openScreen($, false))) void $.ui.open({ id: PANE, title: TITLE })
    return next(e)
  })

  on('command.run', { command: PANE }, async ($, e) => {
    const arg = e.args.trim()
    const said = await regionCommand($, arg)
    if (said) return { text: `${TITLE}: ${said}` }
    if (arg === '끄기' || arg === 'off' || arg === '켜기' || arg === 'on') {
      const isOff = arg === '끄기' || arg === 'off'
      await $.store.set('guard', isOff ? 'off' : 'on')
      return { text: isOff ? `${TITLE}: 지킴이를 껐습니다. 다시 켜려면 /pii-shield 켜기` : `${TITLE}: 지킴이를 켰습니다.` }
    }
    if (await openScreen($, true)) return { text: `${TITLE}: 검사 화면을 열었습니다.` }
    return { text: `${TITLE}: 화면을 열지 못했습니다. 이 파일을 브라우저로 직접 열어 주세요: ${pagePath($.plugin.root)}` }
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text, Button } = $.ui.resolve(e)
    const guard = (await isGuardOn($)) ? '켜짐' : '꺼짐 (/pii-shield 켜기)'
    const region = regionName(await getRegion($))
    return (
      <Box flexDirection="column">
        <Text>파일 속 개인정보를 지움, 바꿈, 그대로로 나눠 가린 사본을 만듭니다.</Text>
        <Text dimColor>검사는 이 컴퓨터의 브라우저 안에서만 하고 AI 로 보내지 않습니다.</Text>
        <Button key="open" label="검사 화면 열기" onPress={() => openScreen($, true)} />
        <Text dimColor>지킴이 {guard}: 대응표는 AI 가 열지 못하고, 주민등록번호와 카드번호는 AI 로 넘어가지 않습니다.</Text>
        <Text dimColor>따를 나라: {region} (바꾸려면 /pii-shield 나라 일본)</Text>
      </Box>
    )
  })
}
