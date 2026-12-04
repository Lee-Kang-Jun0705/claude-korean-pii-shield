# 시험용 진짜 PPT 파일 만들기 (python-pptx). 사람·번호는 모두 지어낸 것이다.
import os
from pptx import Presentation
from pptx.util import Inches

here = os.path.dirname(os.path.abspath(__file__))
pr = Presentation()
pr.core_properties.author = '김작성'
pr.core_properties.last_modified_by = '박수정'
s1 = pr.slides.add_slide(pr.slide_layouts[1])
s1.shapes.title.text = '홍길동 제안서'
s1.placeholders[1].text = '연락처 010-0000-1234'
s1.notes_slide.notes_text_frame.text = '담당자 이순신 메모'
s2 = pr.slides.add_slide(pr.slide_layouts[5])
t = s2.shapes.add_table(2, 2, Inches(1), Inches(2), Inches(6), Inches(1)).table
for c, v in zip([t.cell(0, 0), t.cell(0, 1), t.cell(1, 0), t.cell(1, 1)], ['성명', '전화', '홍길동', '010-0000-1234']): c.text = v
pr.save(os.path.join(here, 'ooxml-sample.pptx'))
print('ok')
