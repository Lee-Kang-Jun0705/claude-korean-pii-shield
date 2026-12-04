// 문단 → 조각(segment) 목록, 그리고 고친 글자를 문단에 되돌려 넣기 (워드·PPT 공용)
'use strict';
{
  const PG = globalThis.PG;
  const ox = (PG.ooxml = PG.ooxml || {});

  // 표 첫 행의 같은 열 글자
  function label(sc, c) {
    if (c.row < 1) return '';
    const h = (sc.tables[c.tbl].rows[0] || []).find((x) => x.col === c.col);
    return h ? h.paras.map((p) => p.text).join(' ').trim() : '';
  }

  // key: 부품 이름표(조각 id 앞머리), name: where 앞머리, ordinal: 「N번째 문단」을 붙일지
  ox.segments = function (xml, pfx, key, name, ordinal) {
    const sc = ox.scan(xml, pfx), out = [];
    sc.paras.forEach((p) => { p.text = p.nodes.map((n) => n.text).join(''); if (p.cell) p.cell.paras.push(p); });
    sc.paras.forEach((p, i) => {
      if (!p.text.trim()) return;
      const seg = { id: key + ':' + i, text: p.text, where: name + (ordinal ? ' ' + (i + 1) + '번째 문단' : '') };
      const c = p.cell;
      if (c) {
        seg.where = name + ' 표' + (c.tbl + 1) + ' ' + (c.row + 1) + '행 ' + (c.col + 1) + '열';
        seg.group = key + ':t' + c.tbl + 'r' + c.row;
        const l = label(sc, c);
        if (l) seg.label = l;
      }
      out.push(seg);
    });
    return out;
  };

  // cmap = PG.formats.changedMap(changed). 고친 문단의 글자 조각만 바꾼 XML 을 돌려준다.
  ox.rewrite = function (xml, pfx, key, cmap) {
    const list = [];
    ox.scan(xml, pfx).paras.forEach((p, i) => {
      const ch = cmap[key + ':' + i];
      if (ch) list.push.apply(list, ox.nodeEdits(p, ch));
    });
    return ox.patch(xml, pfx, list);
  };
}
