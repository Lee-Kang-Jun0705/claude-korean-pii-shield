// 화면에 필요한 묶음을 차례로 불러온다. 묶음마다 _files.js 가 불러올 파일을 적어 둔다.
'use strict';
{
  const AREAS = ['i18n', 'base', 'core', 'ooxml', 'hwp', 'pdf', 'app'];
  const failed = [];

  // 주소 목록을 적힌 순서대로 실행하고, 다 끝나면 done 을 부른다.
  function loadAll(urls, done) {
    let left = urls.length;
    if (!left) { done(); return; }
    const step = () => { left -= 1; if (!left) done(); };
    urls.forEach((u) => {
      const s = document.createElement('script');
      s.src = 'js/' + u;
      s.async = false;
      s.onload = step;
      s.onerror = () => { failed.push(u); step(); };
      document.head.appendChild(s);
    });
  }

  function start() {
    const PG = globalThis.PG;
    if (!PG || !PG.app || !PG.app.start) {
      document.getElementById('view').textContent = '화면을 불러오지 못했습니다. 폴더를 통째로 다시 받아 index.html 을 열어 주세요.';
      return;
    }
    PG.loadFailed = failed;
    PG.app.start();
  }

  globalThis.PG_FILES = [];
  loadAll(AREAS.map((a) => a + '/_files.js'), () => loadAll(globalThis.PG_FILES.slice(), start));
}
