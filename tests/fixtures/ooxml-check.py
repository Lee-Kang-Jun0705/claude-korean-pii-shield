# 시험용: 저장한 파일의 모든 XML 이 올바른 모양인지 보고, python-docx · openpyxl · python-pptx 로 열어 본다.
# 사용: python3 -I ooxml-check.py 파일 확장자
import sys, zipfile
import xml.etree.ElementTree as ET

path, ext = sys.argv[1], sys.argv[2]
z = zipfile.ZipFile(path)
if z.testzip() is not None:
    sys.exit('zip 손상')
count = 0
for name in z.namelist():
    if name.endswith('.xml') or name.endswith('.rels'):
        ET.fromstring(z.read(name))
        count += 1
if ext == 'docx':
    import docx
    info = len(docx.Document(path).paragraphs)
elif ext == 'xlsx':
    import openpyxl
    info = sum(ws.max_row for ws in openpyxl.load_workbook(path).worksheets)
else:
    import pptx
    info = len(pptx.Presentation(path).slides)
print('ok xml=%d open=%d' % (count, info))
