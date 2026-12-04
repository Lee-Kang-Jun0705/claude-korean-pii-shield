# 시험용 진짜 워드 파일 만들기 (python-docx). 사람·번호는 모두 지어낸 것이다. 엑셀·PPT 는 ooxml-make-xlsx.py · ooxml-make-pptx.py
import os
from docx import Document
from docx.opc.constants import RELATIONSHIP_TYPE as RT
from docx.oxml import parse_xml

here = os.path.dirname(os.path.abspath(__file__))
W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"'
R = 'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"'

d = Document()
d.core_properties.author = '김작성'
d.core_properties.last_modified_by = '박수정'
d.sections[0].header.paragraphs[0].text = '담당 이순신 02-0000-5678'
d.sections[0].footer.paragraphs[0].text = '바닥글 홍길동'
p = d.add_paragraph('고객 ')
p.add_run('홍길').bold = True
p.add_run('동 연락처 010-0000-')
p.add_run('1234')
t = d.add_table(rows=2, cols=3)
for c, v in zip(t.rows[0].cells, ['성명', '연락처', '주민번호']): c.text = v
for c, v in zip(t.rows[1].cells, ['홍길동', '010-0000-1234', '900101-1234567']): c.text = v
q = d.add_paragraph('메일: ')
rid = d.part.relate_to('mailto:hong@example.com', RT.HYPERLINK, is_external=True)
q._p.append(parse_xml('<w:hyperlink %s %s r:id="%s"><w:r><w:t>hong@example.com</w:t></w:r></w:hyperlink>' % (W, R, rid)))
r = d.add_paragraph('끝 ').add_run('문단')
r._r.addnext(parse_xml('<w:del %s w:id="90" w:author="박수정" w:date="2026-01-01T00:00:00Z"><w:r><w:delText>지운이름홍길동</w:delText></w:r></w:del>' % W))
d.add_comment(d.paragraphs[0].runs[0], text='홍길동 확인 필요', author='박수정', initials='PS')
d.save(os.path.join(here, 'ooxml-sample.docx'))
print('ok')
