// 개인정보 가림막 mod: 검사 화면을 열고(cmux 탭 또는 기본 브라우저), 옆 패널과 /pii-shield 명령과 지킴이를 단다. 글은 고른 나라의 말로 나온다.
import type { Register } from 'claude-code'

import { isGuardOn, registerGuard } from './guard'
import { lang, langOf, msg, regionName } from './i18n'
import { openScreen, pagePath } from './open'
import { getRegion, regionCommand } from './region'

const PANE = 'pii-shield'

export const register: Register = on => {
  registerGuard(on)
  on('session.start', async ($, e, next) => {
    const l = await lang($)
    await $.command.register({ name: PANE, description: msg(l, 'about') })
    // cmux 안이면 오른쪽 브라우저 칸에 탭으로 열고, 밖이면 옆 패널에 여는 단추를 둔다.
    if (e.isInteractive && !(await openScreen($, false))) void $.ui.open({ id: PANE, title: msg(l, 'name') })
    return next(e)
  })
  on('command.run', { command: PANE }, async ($, e) => {
    const arg = e.args.trim()
    const said = await regionCommand($, arg)
    if (said) return { text: said }
    const l = await lang($)
    if (arg === '끄기' || arg === 'off' || arg === '켜기' || arg === 'on') {
      const isOff = arg === '끄기' || arg === 'off'
      await $.store.set('guard', isOff ? 'off' : 'on')
      return { text: msg(l, isOff ? 'guardOff' : 'guardOn') }
    }
    if (await openScreen($, true)) return { text: msg(l, 'opened') }
    return { text: msg(l, 'openFail', { path: pagePath($.plugin.root) }) }
  })
  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text, Button } = $.ui.resolve(e)
    const region = await getRegion($)
    const l = langOf(region)
    const state = msg(l, (await isGuardOn($)) ? 'stateOn' : 'stateOff')
    return (
      <Box flexDirection="column">
        <Text>{msg(l, 'panelIntro')}</Text>
        <Text dimColor>{msg(l, 'panelLocal')}</Text>
        <Button key="open" label={msg(l, 'panelOpen')} onPress={() => openScreen($, true)} />
        <Text dimColor>{msg(l, 'panelGuard', { state })}</Text>
        <Text dimColor>{msg(l, 'panelRegion', { region: regionName(l, region) })}</Text>
      </Box>
    )
  })
}
