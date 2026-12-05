// 외국 이름·주소: 머리글 뒤에 쓴 값을 잡고, 같은 이름은 본문에서도 잡는다
import test from 'node:test'
import assert from 'node:assert/strict'
import { C } from './fixtures/region-helper.mjs'
import { find, seg } from './fixtures/core-helper.mjs'

const of = (t, k) => find(t).filter((f) => f.kind === k).map((f) => f.text)

test('영어 이름: 머리글 뒤 대문자 낱말 둘·셋, 같은 이름은 본문에서도', () => {
  assert.deepEqual(of('Customer name: Emily Carter\nNotes: Emily Carter called.', 'name'), ['Emily Carter', 'Emily Carter'])
  assert.deepEqual(of('Staff: Daniel Brooks (d@example.com)', 'name'), ['Daniel Brooks'])
  assert.deepEqual(of('File name: Report Draft\nUsername: Jane Doe', 'name'), [])
})

test('일본어·중국어 이름: 붙은 さん·様 은 떼고 잡는다', () => {
  assert.deepEqual(of('顧客名: 佐藤 美咲\n相談: 佐藤 美咲さんから連絡', 'name'), ['佐藤 美咲', '佐藤 美咲'])
  assert.deepEqual(of('氏名：山田 花子様', 'name'), ['山田 花子'])
  assert.deepEqual(of('客户姓名: 王丽娜\n后续: 陈伟将回电给王丽娜。', 'name'), ['王丽娜', '王丽娜'])
})

test('외국 주소: 머리글 뒤 그 줄 끝까지', () => {
  assert.deepEqual(of('Address: 1200 Market Street, San Francisco, CA 94103', 'address'), ['1200 Market Street, San Francisco, CA 94103'])
  assert.deepEqual(of('住所: 東京都新宿区西新宿2-8-1', 'address'), ['東京都新宿区西新宿2-8-1'])
  assert.deepEqual(of('地址: 上海市浦东新区世纪大道100号', 'address'), ['上海市浦东新区世纪大道100号'])
  assert.deepEqual(of('Address: n/a', 'address'), [])
})

test('머리글로 역할을 정한다', () => {
  const r = C.scan([seg('Customer name: Emily Carter\n担当: 田中 健太')], {})
  assert.deepEqual(r.people.map((p) => [p.name, p.role]), [['Emily Carter', '고객'], ['田中 健太', '담당자']])
})
