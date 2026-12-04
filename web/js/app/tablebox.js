// 내려받기 화면의 「대응표」 칸: 누가 누구인지 적힌 열쇠 파일을 암호로 잠가 내려받는다.
'use strict';
{
  const PG = globalThis.PG;
  const h = PG.ui.h;

  async function save(st, pw1, pw2, msg) {
    if (pw1.value !== pw2.value) { msg.textContent = '암호 두 칸이 서로 다릅니다.'; return; }
    if (pw1.value && pw1.value.length < 8) { msg.textContent = '암호는 8글자 이상으로 정해 주세요.'; return; }
    if (!pw1.value && !st.plainOk) {
      st.plainOk = true;
      msg.textContent = '암호 없이 저장하면 파일을 연 사람 누구나 이름을 볼 수 있습니다. 그래도 받으려면 한 번 더 눌러 주세요.';
      return;
    }
    try {
      PG.ui.download(PG.app.names(st).table, await PG.vault.pack(st.outTable, pw1.value), 'application/json');
      msg.textContent = '대응표를 내려받았습니다. 가린 문서와 다른 곳에 보관하세요. 암호를 잊으면 되살릴 수 없습니다.';
    } catch (e) { msg.textContent = PG.app.say(e); }
  }

  PG.parts.tableBox = function (st) {
    const n = st.outTable && st.outTable.entries ? st.outTable.entries.length : 0;
    if (!n) return null;
    const canLock = PG.vault.canLock();
    const pw1 = h('input', { type: 'password', class: 'input', placeholder: '대응표를 잠글 암호 (8글자 이상)', autocomplete: 'new-password', disabled: !canLock });
    const pw2 = h('input', { type: 'password', class: 'input', placeholder: '암호 한 번 더', autocomplete: 'new-password', disabled: !canLock });
    const msg = h('p', { class: 'note' });
    if (!canLock) { st.plainOk = true; msg.textContent = '이 브라우저에서는 암호로 잠글 수 없어 잠그지 않은 파일로 저장됩니다.'; }
    return h('section', { class: 'block keep-out' }, [
      h('h3', { text: '대응표 (밖으로 내보내면 안 되는 파일)' }),
      h('p', { class: 'sub', text: '꼬리표 ' + n + '개가 원래 누구인지 적힌 열쇠입니다. 나중에 이름을 되살릴 때 필요합니다. 가린 문서와 함께 보내거나 AI 에 넣지 마세요.' }),
      h('div', { class: 'row' }, [pw1, pw2]),
      PG.ui.btn('대응표 받기', 'small', () => save(st, pw1, pw2, msg)), msg,
    ]);
  };
}
