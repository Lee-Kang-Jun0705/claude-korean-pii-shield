// 넣은 파일 읽기: 문서는 조각 목록으로 열고, 대응표 파일은 「이어 쓸 대응표」로 따로 받는다.
'use strict';
{
  const PG = globalThis.PG;
  const MAX = 200 * 1024 * 1024;

  async function readOne(st, f) {
    if (f.size > MAX) { st.errors.push(f.name + ': 200MB 보다 큰 파일은 나눠서 넣어 주세요.'); return; }
    const bytes = new Uint8Array(await f.arrayBuffer());
    if (PG.vault.peek(bytes)) { st.tableFile = { name: f.name, bytes: bytes }; return; }
    try {
      st.items.push({ name: f.name, doc: await PG.formats.open(f.name, bytes) });
    } catch (e) {
      st.errors.push(f.name + ': ' + PG.app.say(e));
    }
  }

  // 화면에서 고르거나 끌어다 놓은 파일들을 받는다.
  PG.app.take = async function (fileList) {
    const st = PG.app.state;
    const files = Array.from(fileList || []);
    if (!files.length) return;
    st.errors = [];
    await PG.app.busy('파일을 읽고 있습니다…', async function () {
      for (const f of files) await readOne(st, f);
    });
    PG.app.go(st.items.length ? 'purpose' : 'drop');
  };
}
