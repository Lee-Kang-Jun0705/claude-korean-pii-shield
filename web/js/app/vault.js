// 대응표 파일 만들기·열기: 암호를 주면 AES-GCM 으로 잠근다(열쇠는 PBKDF2-SHA256 31만 번). 암호 없이도 저장할 수 있다.
'use strict';
{
  const PG = globalThis.PG;
  const ITER = 310000;
  function b64(u8) {
    let s = '';
    for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192));
    return btoa(s);
  }
  function unb64(s) { return Uint8Array.from(atob(s), (c) => c.charCodeAt(0)); }

  async function keyOf(password, salt, iter) {
    const base = await crypto.subtle.importKey('raw', PG.util.encode(password), 'PBKDF2', false, ['deriveKey']);
    const how = { name: 'PBKDF2', salt: salt, iterations: iter, hash: 'SHA-256' };
    return crypto.subtle.deriveKey(how, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }

  // 대응표 → 파일 바이트
  async function pack(table, password) {
    if (!password) return PG.util.encode(JSON.stringify({ pg: 'table', v: 1, enc: false, table: table }, null, 1));
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await keyOf(password, salt, ITER);
    const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, PG.util.encode(JSON.stringify(table)));
    const box = { pg: 'table', v: 1, enc: true, kdf: 'PBKDF2-SHA256', iter: ITER, salt: b64(salt), iv: b64(iv), data: b64(new Uint8Array(data)) };
    return PG.util.encode(JSON.stringify(box));
  }
  // 대응표 파일이면 그 겉모양을, 아니면 null 을 돌려준다.
  function peek(bytes) {
    if (bytes.length > 50 * 1024 * 1024 || bytes[0] !== 0x7b) return null;
    try { const o = JSON.parse(PG.util.decode(bytes)); return o && o.pg === 'table' ? o : null; } catch (e) { return null; }
  }

  // 파일 바이트 → 대응표
  async function unpack(bytes, password) {
    const o = peek(bytes);
    if (!o) throw PG.fail('대응표 파일이 아닙니다.');
    if (!o.enc) return o.table;
    if (!password) throw PG.fail('이 대응표는 암호로 잠겨 있습니다. 암호를 적어 주세요.');
    try {
      const key = await keyOf(password, unb64(o.salt), o.iter);
      const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(o.iv) }, key, unb64(o.data));
      return JSON.parse(PG.util.decode(new Uint8Array(plain)));
    } catch (e) { throw PG.fail('암호가 맞지 않습니다.'); }
  }

  PG.vault = { pack: pack, unpack: unpack, peek: peek, canLock: function () { return !!(globalThis.crypto && crypto.subtle); } };
}
