// 화면 상태와 단계 바꾸기. 단계: drop(넣기) → purpose(질문 하나) → review(요약·확인) → done(내려받기)
'use strict';
{
  const PG = globalThis.PG;

  function fresh() {
    return { step: 'drop', items: [], purpose: null, table: null, tableFile: null, busy: '', errors: [], detail: false, restore: {} };
  }

  PG.views = {};
  PG.app = {
    state: fresh(),
    tab: 'check',
    reset: function () { PG.app.state = fresh(); PG.app.show(); },
    go: function (step) { PG.app.state.step = step; PG.app.show(); },
    setTab: function (tab) { PG.app.tab = tab; PG.app.show(); },

    // 지금 단계의 화면을 다시 그린다.
    show: function () {
      const view = document.getElementById('view');
      const st = PG.app.state;
      const name = PG.app.tab === 'restore' ? 'restore' : st.step;
      view.textContent = '';
      if (st.busy) view.appendChild(PG.ui.h('p', { class: 'busy', text: st.busy }));
      else PG.views[name](view, st);
      document.getElementById('tab-check').classList.toggle('on', PG.app.tab === 'check');
      document.getElementById('tab-restore').classList.toggle('on', PG.app.tab === 'restore');
      window.scrollTo(0, 0);
    },

    // 오류를 사용자에게 보여 줄 쉬운 말로 바꾼다. 뜻밖의 오류는 개발자 도구에도 남긴다.
    say: function (e) {
      if (e && e.userMessage) return e.userMessage;
      console.error(e);
      return '처리하지 못했습니다. 파일이 손상됐거나 지원하지 않는 모양일 수 있습니다.';
    },

    // 오래 걸리는 일을 하는 동안 안내 글을 보여 준다.
    busy: async function (text, work) {
      PG.app.state.busy = text;
      PG.app.show();
      await new Promise((r) => setTimeout(r, 30));
      try { return await work(); } finally { PG.app.state.busy = ''; }
    },
  };
}
