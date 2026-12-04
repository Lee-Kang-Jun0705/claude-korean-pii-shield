// 옛 한글(HWP) 읽기 (3): 디렉터리(폴더·스트림 목록)를 읽어 경로를 붙인다. 열기는 cfb-read.js.
'use strict';
{
  const PG = globalThis.PG;
  const hwp = (PG.hwp = PG.hwp || {});
  const NONE = 0xffffffff;

  // 이름은 UTF-16LE. 이름 길이(널 포함, 바이트)가 64바이트 칸 바로 뒤에 있다
  function nameOf(d, o) {
    const n = Math.max(0, Math.min(hwp.u16(d, o + 64), 64) / 2 - 1);
    let s = '';
    for (let i = 0; i < n; i++) s += String.fromCharCode(hwp.u16(d, o + 2 * i));
    return s;
  }
  // 항목은 128바이트씩: 종류(1 폴더, 2 스트림, 5 뿌리), 왼쪽·오른쪽 형제, 자식, 시작 섹터, 크기
  function entries(d) {
    const list = [];
    for (let o = 0; o + 128 <= d.length; o += 128) {
      const u = (k) => hwp.u32(d, o + k);
      list.push({ name: nameOf(d, o), type: d[o + 66], left: u(68), right: u(72), child: u(76), start: u(116), size: u(120), path: '' });
    }
    return list;
  }
  // 이진 트리(형제·자식)를 돌며 경로(폴더/이름)를 붙인다. 같은 항목을 두 번 만나면 실패
  function paths(list, id, prefix, seen) {
    if (id === NONE) return;
    if (id >= list.length || seen[id]) throw hwp.bad();
    seen[id] = true;
    const e = list[id];
    e.path = prefix + e.name;
    paths(list, e.left, prefix, seen);
    paths(list, e.right, prefix, seen);
    if (e.type === 1) paths(list, e.child, e.path + '/', seen);
  }

  // 디렉터리 바이트 → 항목 목록 (path 가 채워진다)
  hwp.dirTree = function (d) {
    const list = entries(d);
    if (!list.length) throw hwp.bad();
    paths(list, list[0].child, '', {});
    return list;
  };
}
