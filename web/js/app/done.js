// 4단계 화면: 내려받기 — 가린 문서(형식 고르기), 처리 기록, 대응표
'use strict';
{
  const PG = globalThis.PG;
  const h = PG.ui.h;

  function fileRow(it) {
    const targets = PG.formats.targets(it.doc);
    const sel = h('select', { class: 'input', 'aria-label': it.name + ' 저장 형식' }, targets.map((t) => h('option', { value: t.id, text: t.label })));
    const msg = h('p', { class: 'note' });
    const get = async function () {
      msg.textContent = '만드는 중입니다…';
      try {
        const out = await PG.app.make(it, sel.value);
        PG.ui.download(out.name, out.bytes, out.mime);
        msg.textContent = out.name + ' 파일을 내려받았습니다. ' + PG.app.verifyText(out) + (out.warnings.length ? ' ' + out.warnings.join(' ') : '');
        msg.className = out.left && out.left.length ? 'errors' : 'note';
      } catch (e) { msg.textContent = PG.app.say(e); msg.className = 'errors'; }
    };
    const c = it.applied.counts;
    return h('div', { class: 'card' }, [
      h('p', { class: 'q', text: it.name, translate: 'no' }),
      h('p', { class: 'why', text: '지움 ' + c.delete + ', 바꿈 ' + c.mask + ', 그대로 ' + c.keep }),
      h('div', { class: 'row' }, [sel, PG.ui.btn('가린 문서 받기', 'primary', get)]), msg,
    ]);
  }

  PG.views.done = function (view, st) {
    view.appendChild(h('h2', { text: '4. 다 됐습니다. 내려받아 주세요' }));
    view.appendChild(h('section', { class: 'block' }, [
      h('h3', { text: '가린 문서 (보내도 되는 파일)' }),
      h('p', { class: 'sub', text: '받을 형식을 고를 수 있습니다. 파일은 브라우저의 내려받기 폴더에 저장됩니다.' }),
    ].concat(st.items.map(fileRow))));
    view.appendChild(h('section', { class: 'block' }, [
      h('h3', { text: '처리 기록' }),
      h('p', { class: 'sub', text: '어디에서 무엇을 지우고 바꿨는지 적은 표입니다. 지운 값은 적혀 있지 않습니다.' }),
      PG.ui.btn('처리 기록 받기', 'small', () => PG.ui.download(PG.app.names(st).log, PG.app.logFile(st), PG.MIME.txt)),
    ]));
    const box = PG.parts.tableBox(st);
    if (box) view.appendChild(box);
    view.appendChild(h('div', { class: 'row' }, [PG.ui.btn('고치러 돌아가기', 'ghost', () => PG.app.go('review')), PG.ui.btn('새 파일 넣기', 'ghost', PG.app.reset)]));
  };
}
