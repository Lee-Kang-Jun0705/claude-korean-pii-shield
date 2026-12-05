// 2단계 화면: 질문 하나 — 이 문서를 어디에 쓰나요?
'use strict';
{
  const PG = globalThis.PG;
  const h = PG.ui.h;
  const CHOICES = [
    { id: 'inside', title: '회사 안에서만 봅니다', note: '주민등록번호처럼 위험한 정보만 지웁니다. 이름과 연락처는 그대로 둡니다.' },
    { id: 'outside', title: '회사 밖으로 보냅니다', note: '위험한 정보는 지우고, 이름과 연락처는 [고객A] 같은 꼬리표로 바꿉니다.' },
    { id: 'ai', title: 'AI 에 넣습니다', note: '밖으로 보낼 때와 똑같이 가립니다. AI 가 돌려준 글은 위쪽 이름 되살리기에서 원래 이름으로 되돌립니다.' },
  ];

  // 이어 쓸 대응표가 있으면 먼저 연다(잠겨 있으면 암호가 필요하다).
  async function loadTable(st, password) {
    if (!st.tableFile || st.table) return;
    st.table = await PG.vault.unpack(st.tableFile.bytes, password);
  }

  async function choose(st, id, pwInput, msg) {
    try {
      await loadTable(st, pwInput ? pwInput.value : '');
    } catch (e) { msg.textContent = PG.app.say(e); return; }
    st.purpose = id;
    st.region = PG.core.region;
    await PG.app.busy('개인정보를 찾고 있습니다…', async function () { PG.app.scan(); });
    PG.app.go('review');
  }

  PG.views.purpose = function (view, st) {
    const locked = st.tableFile && !st.table && PG.vault.peek(st.tableFile.bytes).enc;
    const pw = locked ? h('input', { type: 'password', class: 'input', placeholder: '대응표를 잠근 암호', autocomplete: 'off' }) : null;
    const msg = h('p', { class: 'errors' });
    view.appendChild(h('h2', { text: '2. 이 문서를 어디에 쓰나요?' }));
    view.appendChild(h('p', { class: 'sub', translate: 'no', text: st.items.map((it) => it.name).join(', ') }));
    view.appendChild(PG.app.regionBox());
    if (st.errors.length) view.appendChild(h('ul', { class: 'errors' }, st.errors.map((t) => h('li', { text: t }))));
    if (st.tableFile) view.appendChild(h('p', { class: 'note', text: '넣어 주신 대응표(' + st.tableFile.name + ')의 꼬리표를 이어 씁니다.' }));
    if (pw) view.appendChild(pw);
    view.appendChild(msg);
    CHOICES.forEach((c) => {
      const b = h('button', { type: 'button', class: 'choice', onclick: () => choose(st, c.id, pw, msg) }, [
        h('strong', { text: c.title }), h('span', { text: c.note }),
      ]);
      view.appendChild(b);
    });
    view.appendChild(PG.ui.btn('처음으로', 'ghost', PG.app.reset));
  };
}
