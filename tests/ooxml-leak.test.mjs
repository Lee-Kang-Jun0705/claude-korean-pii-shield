import test from 'node:test'
import assert from 'node:assert/strict'
import { PG, openFix, maskAll, leaks, pyCheck } from './fixtures/ooxml-util.mjs'

const WORDS = ['홍길동', '이순신', '박수정', '김작성', 'hong@example.com', '010-0000-1234', '010-0000-5678', '02-0000-5678',
  '900101-1234567', '9001011234567', '9001021234567', '3000000']

for (const ext of ['docx', 'xlsx', 'pptx']) {
  test(ext + ': 모두 가려 저장하면 ZIP 의 어느 항목에도 원래 글자가 없고 파이썬이 연다', async () => {
    const doc = await openFix(ext)
    const out = await PG.formats.save(doc, maskAll(doc, WORDS), 'same')
    assert.deepEqual(await leaks(out.bytes, WORDS), [])
    assert.match(pyCheck(out.bytes, ext), /^ok xml=\d+ open=\d+$/)
    assert.ok(out.warnings.some((w) => w.includes('문서 정보')))
    assert.equal(out.ext, ext)
    const back = await PG.formats.open('x.' + ext, out.bytes)
    assert.equal(back.segments.length, doc.segments.length)
    assert.deepEqual(back.segments.map((s) => s.id), doc.segments.map((s) => s.id))
  })
}
