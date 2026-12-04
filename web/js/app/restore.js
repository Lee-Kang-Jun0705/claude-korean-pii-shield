// 「이름 되살리기」 화면: ① 대응표 넣기 ② 가린 글이나 파일 넣기 ③ 원래 이름이 채워진 결과 받기
'use strict';
{
  const PG = globalThis.PG;
  const h = PG.ui.h;
  function tableStep(r, msg) {
    const pw = h('input', { type: 'password', class: 'input', placeholder: '대응표 암호 (잠근 경우)', autocomplete: 'off' });
    const pick = h('input', { type: 'file', class: 'input', 'aria-label': '대응표 파일' });
    const open = async function () {
      if (!pick.files[0]) { msg.textContent = '대응표 파일을 먼저 골라 주세요.'; return; }
      try { await PG.app.restoreTable(pick.files[0], pw.value); PG.app.show(); } catch (e) { msg.textContent = PG.app.say(e); }
    };
    return h('section', { class: 'block' }, [h('h3', { text: '① 대응표를 넣어 주세요' }), h('div', { class: 'row' }, [pick, pw]), PG.ui.btn('대응표 열기', 'small', open)]);
  }

  function textStep(msg) {
    const input = h('textarea', { class: 'input area', placeholder: 'AI 가 돌려준 글처럼 [고객A] 꼬리표가 들어 있는 글을 붙여 넣으세요', rows: '8' });
    const output = h('textarea', { class: 'input area', rows: '8', readonly: true, 'aria-label': '되살린 글' });
    const run = function () {
      const out = PG.app.restoreText(input.value);
      output.value = out.text;
      msg.textContent = out.count ? '꼬리표 ' + out.count + '곳을 원래 글자로 되살렸습니다.' : '되살릴 꼬리표를 찾지 못했습니다.';
    };
    const copy = function () { output.select(); document.execCommand('copy'); msg.textContent = '되살린 글을 복사했습니다.'; };
    return h('section', { class: 'block' }, [h('h3', { text: '② 글을 붙여 넣거나' }), input, PG.ui.btn('글 되살리기', 'primary', run), output, PG.ui.btn('되살린 글 복사', 'small', copy)]);
  }

  function fileStep(msg) {
    const pick = h('input', { type: 'file', class: 'input', 'aria-label': '가린 문서 파일' });
    const run = async function () {
      if (!pick.files[0]) { msg.textContent = '가린 문서 파일을 먼저 골라 주세요.'; return; }
      try {
        const n = await PG.app.restoreFile(pick.files[0]);
        msg.textContent = n ? '조각 ' + n + '곳을 되살린 파일을 내려받았습니다.' : '되살릴 꼬리표를 찾지 못했습니다.';
      } catch (e) { msg.textContent = PG.app.say(e); }
    };
    return h('section', { class: 'block' }, [h('h3', { text: '③ 가린 문서 파일을 넣으세요' }), h('div', { class: 'row' }, [pick, PG.ui.btn('파일 되살리기', 'primary', run)])]);
  }

  PG.views.restore = function (view, st) {
    const r = st.restore;
    const msg = h('p', { class: 'note', role: 'status' });
    view.appendChild(h('h2', { text: '이름 되살리기' }));
    view.appendChild(h('p', { class: 'sub', text: '가린 문서의 [고객A] 같은 꼬리표를 원래 이름으로 되돌립니다. 되살린 결과에는 개인정보가 다시 들어 있으니 밖으로 보내지 마세요.' }));
    if (!r.table) { view.appendChild(tableStep(r, msg)); view.appendChild(msg); return; }
    view.appendChild(h('p', { class: 'note', text: '대응표를 열었습니다: ' + r.tableName + ' (꼬리표 ' + r.table.entries.length + '개)' }));
    [textStep(msg), fileStep(msg), msg, PG.ui.btn('다른 대응표 쓰기', 'ghost', () => { st.restore = {}; PG.app.show(); })].forEach((n) => view.appendChild(n));
  };
}
