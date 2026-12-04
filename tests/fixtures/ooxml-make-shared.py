# 시험용 엑셀(공유 문자열 방식): xlsxwriter 는 글자 칸을 sharedStrings 로 저장한다. 이름은 지어낸 것이다.
import os
import xlsxwriter

here = os.path.dirname(os.path.abspath(__file__))
wb = xlsxwriter.Workbook(os.path.join(here, 'ooxml-shared.xlsx'))
ws = wb.add_worksheet('명단')
bold = wb.add_format({'bold': True})
ws.write_row('A1', ['성명', '비고'])
ws.write_row('A2', ['홍길동', '홍길동'])
ws.write_row('A3', ['이순신', '메모 없음'])
ws.write_rich_string('C2', '담당 ', bold, '홍길동', ' 확인')
ws.write_formula('B4', '=A2&"님"', None, '홍길동님')
ws.write_formula('B5', '=1+1', None, 2)
hid = wb.add_worksheet('급여')
hid.write_row('A1', ['성명', '금액'])
hid.write_row('A2', ['홍길동', 3000000])
hid.hide()
wb.set_properties({'author': '김작성'})
wb.close()
print('ok')
