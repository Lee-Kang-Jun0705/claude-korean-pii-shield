# 시험용 진짜 엑셀 파일 만들기 (openpyxl). 사람·번호는 모두 지어낸 것이다.
import os
from openpyxl import Workbook
from openpyxl.comments import Comment

here = os.path.dirname(os.path.abspath(__file__))
wb = Workbook()
ws = wb.active
ws.title = '명단'
ws.append(['성명', '연락처', '주민번호', '비고'])
ws.append(['홍길동', '010-0000-1234', 9001011234567, '홍길동'])
ws.append(['이순신', '010-0000-5678', 9001021234567, '메모 없음'])
ws['A2'].comment = Comment('홍길동 본인 확인', '박수정')
hid = wb.create_sheet('급여')
hid.append(['성명', '금액'])
hid.append(['홍길동', 3000000])
hid.sheet_state = 'hidden'
wb.properties.creator = '김작성'
wb.properties.lastModifiedBy = '박수정'
wb.save(os.path.join(here, 'ooxml-sample.xlsx'))
print('ok')
