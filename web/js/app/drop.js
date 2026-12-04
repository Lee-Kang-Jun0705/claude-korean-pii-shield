// 1단계 화면: 파일 넣기 (끌어다 놓기 또는 눌러서 고르기)
'use strict';
{
  const PG = globalThis.PG;
  const h = PG.ui.h;

  function zone() {
    const input = h('input', { type: 'file', multiple: true, class: 'hidden', id: 'pick', onchange: (e) => PG.app.take(e.target.files) });
    const box = h('label', { class: 'drop', for: 'pick', tabindex: '0', role: 'button' }, [
      h('strong', { text: '파일을 여기에 끌어다 놓으세요' }),
      h('span', { text: '또는 여기를 눌러 컴퓨터에서 고르세요' }),
      h('small', { text: 'PDF, 엑셀, 한글, PPT, 워드, 메모장, CSV 파일. 여러 개를 한꺼번에 넣어도 됩니다' }),
    ]);
    box.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
    ['dragenter', 'dragover'].forEach((ev) => box.addEventListener(ev, (e) => { e.preventDefault(); box.classList.add('over'); }));
    ['dragleave', 'drop'].forEach((ev) => box.addEventListener(ev, () => box.classList.remove('over')));
    return h('div', {}, [input, box]);
  }

  PG.views.drop = function (view, st) {
    view.appendChild(h('h2', { text: '1. 검사할 파일을 넣어 주세요' }));
    view.appendChild(zone());
    if (st.errors.length) {
      view.appendChild(h('ul', { class: 'errors' }, st.errors.map((t) => h('li', { text: t }))));
    }
    view.appendChild(h('ul', { class: 'hints' }, [
      h('li', { text: '원본 파일은 바뀌지 않습니다. 가린 사본을 새로 만들어 드립니다.' }),
      h('li', { text: '전에 받아 둔 대응표가 있으면 함께 넣으세요. 같은 사람에게 같은 꼬리표를 이어 붙입니다.' }),
      h('li', { text: '그림 속 글자와 손글씨는 검사하지 못합니다.' }),
    ]));
  };
}
