// 화면 시작: 탭 단추를 잇고, 창 어디에 파일을 놓아도 받도록 한다.
'use strict';
{
  const PG = globalThis.PG;

  function onDrop(e) {
    e.preventDefault();
    if (PG.app.tab === 'check' && PG.app.state.step === 'drop' && e.dataTransfer) PG.app.take(e.dataTransfer.files);
  }

  PG.app.start = function () {
    ['check', 'restore', 'guide'].forEach((t) => document.getElementById('tab-' + t).addEventListener('click', () => PG.app.setTab(t)));
    // 창에 파일을 놓았을 때 브라우저가 그 파일을 열어 화면이 바뀌는 것을 막는다.
    window.addEventListener('dragover', (e) => e.preventDefault());
    window.addEventListener('drop', onDrop);
    const failed = PG.loadFailed || [];
    if (failed.length) PG.app.state.errors = ['일부 기능을 불러오지 못했습니다: ' + failed.join(', ')];
    const head = document.querySelector('header');
    head.insertBefore(PG.app.topRegion(), head.firstChild);
    PG.app.initRegion();
    PG.app.show();
  };
}
