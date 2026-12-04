# 시험용 HWPX 만들기: 지어낸 이름·번호만 쓴다. 사용: python3 hwp-make.py <스킬 templates/base 폴더> <출력.hwpx>
import re, sys, zipfile, pathlib
src, out = pathlib.Path(sys.argv[1]), sys.argv[2]
rd = lambda n: (src / n).read_text(encoding='utf-8')
AT = 'paraPrIDRef="0" styleIDRef="0" pageBreak="0" columnBreak="0" merged="0"'
SUB = 'textDirection="HORIZONTAL" lineWrap="BREAK" vertAlign="TOP" linkListIDRef="0" linkListNextIDRef="0" textWidth="0" textHeight="0"'
p = lambda inner, i=0: f'<hp:p id="{i}" {AT}>{inner}</hp:p>'
run = lambda t, c=0: f'<hp:run charPrIDRef="{c}"><hp:t>{t}</hp:t></hp:run>'
sub = lambda inner: f'<hp:subList id="" {SUB} hasTextRef="0" hasNumRef="0">{inner}</hp:subList>'
ctrl = lambda inner: f'<hp:ctrl>{inner}</hp:ctrl>'
def cell(t, c, r):
    a = 'name="" header="0" hasMargin="0" protect="0" editable="0" dirty="0" borderFillIDRef="3"'
    return f'<hp:tc {a}>{sub(p(run(t)))}<hp:cellAddr colAddr="{c}" rowAddr="{r}"/></hp:tc>'
rows = [['성명', '전화'], ['김시험', '010-0000-1234']]
tr = ''.join('<hp:tr>' + ''.join(cell(t, c, r) for c, t in enumerate(row)) + '</hp:tr>' for r, row in enumerate(rows))
tbl = f'<hp:tbl id="9" zOrder="0" rowCnt="2" colCnt="2" cellSpacing="0" borderFillIDRef="3">{tr}</hp:tbl>'
note = ctrl('<hp:footNote number="1" suffixChar=")" instId="1">' + sub(p(run('각주 김시험'))) + '</hp:footNote>')
fb = '<hp:fieldBegin id="5" type="%s" name="" editable="0" dirty="0" zorder="-1" fieldid="5" metaTag="">%s'
param = lambda k, v: f'<hp:parameters cnt="1" name=""><hp:stringParam name="{k}">{v}</hp:stringParam></hp:parameters>'
link = ctrl((fb % ('HYPERLINK', param('Command', 'mailto:test@example.com;1;0;0;'))) + '</hp:fieldBegin>')
memo = '<hp:memogroup><hp:memo id="77"><hp:paraList>' + p(run('메모 김시험')) + '</hp:paraList></hp:memo></hp:memogroup>'
mfield = ctrl((fb % ('MEMO', param('ID', '77'))) + sub(p(run('메모 김시험'))) + '</hp:fieldBegin>')
body = [
    p(run('고객 ') + run('김시험', 1) + run(' 님께 안내드립니다.')),
    p('<hp:run charPrIDRef="0"><hp:t>이름<hp:tab width="4000" leader="0" type="1"/>김시험<hp:lineBreak/>번호 010-0000-1234</hp:t></hp:run>'),
    p(f'<hp:run charPrIDRef="0">{tbl}</hp:run>'),
    p(f'<hp:run charPrIDRef="0"><hp:t>본문 끝 김시험</hp:t>{note}</hp:run>'),
    p(f'<hp:run charPrIDRef="0">{link}<hp:t>test@example.com</hp:t></hp:run>'),
    memo, p(f'<hp:run charPrIDRef="0">{mfield}<hp:t/></hp:run>'),
]
hf = ctrl('<hp:header id="1" applyPageType="BOTH">' + sub(p(run('머리말 김시험'))) + '</hp:header>')
hf += ctrl('<hp:footer id="2" applyPageType="BOTH">' + sub(p(run('꼬리말 김시험'))) + '</hp:footer>')
sec = re.sub(r'(<hp:colPr[^>]*/>\s*</hp:ctrl>)', lambda m: m.group(1) + hf, rd('Contents/section0.xml'), count=1)
sec = sec.replace('</hs:sec>', ''.join(body) + '</hs:sec>')
hpf = rd('Contents/content.hpf').replace('<opf:title/>', '<opf:title>김시험 문서</opf:title>')
for k, v in (('creator', '김시험'), ('lastsaveby', '김시험'), ('CreatedDate', '2026-01-02T00:00:00Z')):
    hpf = hpf.replace(f'<opf:meta name="{k}" content="text"/>', f'<opf:meta name="{k}" content="text">{v}</opf:meta>')
hpf = hpf.replace('</opf:manifest>', '<opf:item id="prv" href="Preview/PrvImage.png" media-type="image/png"/></opf:manifest>')
files = {'Contents/section0.xml': sec, 'Contents/content.hpf': hpf, 'Preview/PrvText.txt': '김시험 문서\r\n고객 김시험 님께 안내드립니다.'}
names = ['version.xml', 'Contents/header.xml', 'Contents/section0.xml', 'Contents/content.hpf', 'Preview/PrvText.txt']
names += ['Preview/PrvImage.png', 'settings.xml', 'META-INF/container.xml', 'META-INF/container.rdf', 'META-INF/manifest.xml']
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
    z.writestr(zipfile.ZipInfo('mimetype'), 'application/hwp+zip', zipfile.ZIP_STORED)
    for n in names:
        z.writestr(n, files[n] if n in files else (src / n).read_bytes())
