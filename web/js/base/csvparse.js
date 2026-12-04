// CSV 읽기·쓰기 도구: 따옴표 안의 쉼표·줄바꿈을 지킨다.
'use strict';
{
  const PG = globalThis.PG;

  // 글 → 행 목록(행마다 칸 목록)
  PG.util.parseCsv = function (text, delim) {
    const rows = [];
    let row = [], cell = '', quoted = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (quoted) {
        if (ch !== '"') cell += ch;
        else if (text[i + 1] === '"') { cell += '"'; i++; }
        else quoted = false;
      } else if (ch === '"' && cell === '') quoted = true;
      else if (ch === delim) { row.push(cell); cell = ''; }
      else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && text[i + 1] === '\n') i++;
        row.push(cell); rows.push(row); row = []; cell = '';
      } else cell += ch;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    return rows;
  };

  // 칸 하나를 CSV 에 넣을 모양으로
  PG.util.csvCell = function (v, delim) {
    return /["\r\n]/.test(v) || v.indexOf(delim) >= 0 ? '"' + v.replace(/"/g, '""') + '"' : v;
  };
}
