// 가린 문서 만들기: 사람이 정한 대로 글자를 바꾸고(apply), 고른 형식의 파일로 만든다.
'use strict';
{
  const PG = globalThis.PG;

  // 문서마다 바꿀 내용을 정한다. 대응표는 앞 문서의 것을 이어 써서 같은 사람이 같은 꼬리표를 받는다.
  PG.app.build = async function () {
    const st = PG.app.state;
    try {
      await PG.app.busy('가린 문서를 만들고 있습니다…', async function () {
        let table = st.table;
        st.items.forEach((it) => {
          it.applied = PG.core.apply(it.doc.segments, it.scan, { purpose: st.purpose, table: table });
          table = it.applied.table;
          it.out = {};
        });
        st.outTable = table;
      });
      PG.app.go('done');
    } catch (e) { st.errors = [PG.app.say(e)]; PG.app.go('review'); }
  };

  // 한 문서를 target 형식으로 만든다. 같은 형식은 한 번 만든 것을 다시 쓴다.
  PG.app.make = async function (it, target) {
    if (it.out[target]) return it.out[target];
    const out = await PG.formats.save(it.doc, it.applied.changed, target, {});
    out.name = PG.util.stem(it.name) + '.' + PG.i18n.t('가림') + '.' + out.ext;
    out.left = await PG.app.verify(it, out);
    it.out[target] = out;
    return out;
  };

  // 결과 파일 이름들
  PG.app.names = function (st) {
    const T = PG.i18n.t, first = PG.util.stem(st.items[0].name) + (st.items.length > 1 ? T(' 외 {0}개', st.items.length - 1) : '');
    return { log: first + '.' + T('처리기록') + '.txt', table: '[' + T('내보내기금지') + '] ' + first + '.' + T('대응표') + '.json' };
  };
}
