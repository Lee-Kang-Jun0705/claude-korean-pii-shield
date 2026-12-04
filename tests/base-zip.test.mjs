import test from 'node:test'
import assert from 'node:assert/strict'
import { load } from './load.mjs'

const { zip, xml } = load('base')

test('묶었다가 풀면 이름·내용·순서가 그대로다', async () => {
  const big = new Uint8Array(50000).map((_, i) => i % 7)
  const packed = await zip.write([
    { name: 'mimetype', data: zip.encode('application/hwp+zip'), stored: true },
    { name: '한글/문서.xml', data: zip.encode('<a>가나다</a>') },
    { name: 'big.bin', data: big },
  ])
  const back = await zip.read(packed)
  assert.deepEqual(back.map((e) => e.name), ['mimetype', '한글/문서.xml', 'big.bin'])
  assert.equal(back[0].stored, true)
  assert.equal(zip.decode(back[1].data), '<a>가나다</a>')
  assert.deepEqual(back[2].data, big)
  assert.ok(packed.length < 5000)
})

test('시스템 unzip 이 우리가 만든 ZIP 을 읽는다', async () => {
  const { execFileSync } = await import('node:child_process')
  const { writeFileSync, mkdtempSync } = await import('node:fs')
  const { tmpdir } = await import('node:os')
  const file = mkdtempSync(tmpdir() + '/pg-') + '/t.zip'
  writeFileSync(file, await zip.write([{ name: 'a.txt', data: zip.encode('hello hello hello hello') }]))
  assert.equal(execFileSync('unzip', ['-p', file, 'a.txt']).toString(), 'hello hello hello hello')
})

test('XML 글자 바꾸기는 왕복해도 그대로다', () => {
  const s = '<이름 a="1">&\'값\'</이름>'
  assert.equal(xml.unesc(xml.esc(s)), s)
  assert.equal(xml.unesc('&#44032;&#xAC01;&amp;lt;'), '가각&lt;')
})
