# Dựng báo cáo Lập trình mạng thành file .docx theo form mẫu: bìa có khung, đầu trang, chân trang, mục lục.
import os, io, json, zipfile
import docx as D
from docx import para, run, heading, title, table, figure, code, toc, picture, rpr, esc
import content as C

HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(HERE)
D.REFS.update(C.REFS)
NS = ('xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" '
      'xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" '
      'xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"')
PAGE = '<w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1418" w:right="1134" w:bottom="1418" w:left="1701" w:header="680" w:footer="680" w:gutter="0"/>'

def center(text, sz=26, b=False, i=False, before=0, after=0, line=360):
    return para(text, jc='center', first=0, sz=sz, b=b, i=i, before=before, after=after, line=line)

# ---------- bìa (in hai lần: bìa chính và bìa phụ) ----------
def cover():
    x = center('TRƯỜNG ĐẠI HỌC CÔNG NGHỆ THÔNG TIN', before=200)
    x += center('VÀ TRUYỀN THÔNG VIỆT - HÀN')
    x += center('KHOA KHOA HỌC MÁY TÍNH', b=True)
    x += para(jc='center', first=0, line=240, before=200, after=200, raw=picture(C.OLD + 'tpl/word/media/image2.png', 1.55) % '')
    x += center('BÁO CÁO', sz=44, b=True, after=60)
    x += center('LẬP TRÌNH MẠNG', sz=60, b=True, after=120)
    x += center('TÊN ĐỀ TÀI', sz=40, b=True, after=160)
    for line in C.TITLE: x += center(line, sz=28, b=True)
    tabs = '<w:tabs><w:tab w:val="left" w:pos="3700"/></w:tabs>'
    for n, (name, code_) in enumerate(C.STUDENTS):
        label = 'Sinh viên thực hiện' if n == 0 else ''
        mark = ': ' if n == 0 else '  '
        x += para('%s\t%s%s - %s' % (label, mark, name, code_), jc='left', first=0, left=900, b=True, before=560 if n == 0 else 0, after=0, extra=tabs)
    x += para('Giảng viên hướng dẫn\t: ' + C.GVHD, jc='left', first=0, left=900, b=True, after=0, extra=tabs)
    x += center(C.DATE, b=True, i=True, before=1500)
    return x

BORDER = ''.join('<w:%s w:val="thinThickSmallGap" w:sz="24" w:space="24" w:color="1F3A93"/>' % s for s in ('top', 'left', 'bottom', 'right'))
def section(refs, num):
    # Đoạn rỗng mang thông tin kết thúc một phần (section) của tài liệu.
    return '<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/><w:sectPr>%s%s%s</w:sectPr></w:pPr></w:p>' % (refs, PAGE, num)
HF = '<w:headerReference w:type="default" r:id="rIdHeader"/><w:footerReference w:type="default" r:id="rIdFooter"/>'
EMPTY_HF = '<w:headerReference w:type="default" r:id="rIdHeader0"/><w:footerReference w:type="default" r:id="rIdFooter0"/>'

body = cover() + '<w:p><w:r><w:br w:type="page"/></w:r></w:p>' + cover()
body += '<w:p><w:pPr><w:sectPr>%s%s<w:pgBorders w:offsetFrom="page">%s</w:pgBorders></w:sectPr></w:pPr></w:p>' % (EMPTY_HF, PAGE, BORDER)

# Số trang điền sẵn cho mục lục: do pdf.py ghi ra (chạy pdf.py trước build.py).
TOC = json.load(open('toc.json', encoding='utf8')) if os.path.exists('toc.json') else []
def entries(kinds, level=None):
    return [(level or k, t, pg) for k, t, pg in TOC if k in kinds]

# ---------- phần đầu: lời cảm ơn, nhận xét, mục lục, các danh mục ----------
front = heading(1, 'LỜI CẢM ƠN')
for t in C.THANKS: front += para(t)
front += para(C.DATE, jc='center', first=0, left=4200, b=True, i=True, before=240, after=0)
front += para('Người thực hiện', jc='center', first=0, left=4200, i=True, after=900)
w3 = D.TEXT_W // 3
front += '<w:tbl><w:tblPr><w:tblW w:w="%d" w:type="dxa"/><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>%s</w:tblGrid><w:tr>%s</w:tr></w:tbl>' % (
    w3 * 3, '<w:gridCol w:w="%d"/>' % w3 * 3, ''.join('<w:tc><w:tcPr><w:tcW w:w="%d" w:type="dxa"/></w:tcPr>%s</w:tc>' % (w3, center(n)) for n in C.SIGN))
front += title('NHẬN XÉT CỦA GIÁO VIÊN HƯỚNG DẪN')
for _ in range(17): front += para('.' * 139, jc='left', first=0, after=0, sz=24, line=420)
front += para('Chữ kí của GVHD', jc='center', first=0, left=4800, b=True, before=300)
front += title('MỤC LỤC') + toc('TOC \\o "1-3" \\h \\z', entries((1, 2, 3)))
front += title('DANH MỤC CÁC TỪ VIẾT TẮT')
front += table([700, 1500, 3400, 3400], [['STT', 'Từ viết tắt', 'Từ đầy đủ', 'Ý nghĩa']] + [[str(n + 1)] + list(r) for n, r in enumerate(C.ABBR)])
front += title('DANH MỤC HÌNH ẢNH') + toc('TOC \\h \\z \\t "HinhCap,4"', entries(('fig',), 4))
front += title('DANH MỤC BẢNG BIỂU') + toc('TOC \\h \\z \\t "BangCap,4"', entries(('tbl',), 4))
body += front + section(HF, '<w:pgNumType w:fmt="lowerRoman" w:start="2"/>')

# ---------- thân báo cáo ----------
first = True
for blk in C.B:
    kind = blk[0]
    if kind == 'h1': body += heading(1, blk[1], page_break=not first); first = False
    elif kind == 'h2': body += heading(2, blk[1])
    elif kind == 'h3': body += heading(3, blk[1])
    elif kind == 'p': body += para(blk[1])
    elif kind == 'ul': body += ''.join(para('– ' + it, first=0, after=60) for it in blk[1])
    elif kind == 'fig': body += figure(blk[1], blk[2], **blk[3])
    elif kind == 'tbl': body += table(blk[2], blk[3], cap=blk[1])
    elif kind == 'code': body += code(blk[1])
    elif kind == 'refs':
        for n, key in enumerate(D.cite_order, 1):
            body += para('**[%d]** %s' % (n, C.REFS[key]), jc='left', first=0, after=120, line=312)
unused = [k for k in C.REFS if k not in D.cite_order]
if unused: raise SystemExit('Tài liệu chưa được trích trong bài: ' + ', '.join(unused))
final_sect = '<w:sectPr>%s%s<w:pgNumType w:fmt="decimal" w:start="1"/></w:sectPr>' % (HF, PAGE)
document = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document %s><w:body>%s%s</w:body></w:document>' % (NS, body, final_sect)

# ---------- đầu trang, chân trang ----------
line_b = '<w:pBdr><w:bottom w:val="single" w:sz="8" w:space="1" w:color="000000"/></w:pBdr>'
line_t = '<w:pBdr><w:top w:val="thickThinSmallGap" w:sz="18" w:space="1" w:color="000000"/></w:pBdr><w:tabs><w:tab w:val="right" w:pos="%d"/></w:tabs>' % D.TEXT_W
header = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:hdr %s>%s</w:hdr>' % (NS, para('LẬP TRÌNH MẠNG', jc='left', first=0, sz=24, line=240, after=0, extra=line_b))
page_field = '<w:r>%s<w:fldChar w:fldCharType="begin"/></w:r><w:r>%s<w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r>%s<w:fldChar w:fldCharType="end"/></w:r>' % ((rpr(sz=24),) * 3)
footer = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:ftr %s>%s</w:ftr>' % (NS, para(jc='left', first=0, sz=24, line=240, after=0, extra=line_t,
    raw=run(C.FOOTER, sz=24, i=True) + run('\tTrang ', sz=24) + page_field))
empty_h = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:hdr %s><w:p/></w:hdr>' % NS
empty_f = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:ftr %s><w:p/></w:ftr>' % NS

# ---------- kiểu chữ ----------
def style(sid, name, extra_ppr='', bold=False, italic=False, sz=26, based=True):
    return ('<w:style w:type="paragraph" w:styleId="%s"><w:name w:val="%s"/>%s<w:next w:val="Normal"/><w:qFormat/><w:pPr>%s</w:pPr><w:rPr>%s%s%s<w:sz w:val="%d"/><w:szCs w:val="%d"/></w:rPr></w:style>') % (
        sid, name, '<w:basedOn w:val="Normal"/>' if based else '', extra_ppr, D.FONT, '<w:b/><w:bCs/>' if bold else '', '<w:i/><w:iCs/>' if italic else '', sz, sz)
def toc_style(n, left):
    return style('TOC%d' % n, 'toc %d' % n, '<w:tabs><w:tab w:val="right" w:leader="dot" w:pos="%d"/></w:tabs><w:spacing w:before="30" w:after="30" w:line="320" w:lineRule="auto"/><w:ind w:left="%d"/>' % (D.TEXT_W, left), bold=n < 4)
styles = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles %s><w:docDefaults><w:rPrDefault><w:rPr>%s<w:sz w:val="26"/><w:szCs w:val="26"/><w:lang w:val="vi-VN"/></w:rPr></w:rPrDefault></w:docDefaults>'
          '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>') % (NS, D.FONT)
for n in (1, 2, 3): styles += style('Heading%d' % n, 'heading %d' % n, '<w:keepNext/><w:outlineLvl w:val="%d"/>' % (n - 1), bold=True)
styles += style('HinhCap', 'HinhCap', italic=True, sz=24) + style('BangCap', 'BangCap', italic=True, sz=24)
styles += toc_style(1, 0) + toc_style(2, 280) + toc_style(3, 560) + toc_style(4, 0)
styles += '<w:style w:type="character" w:styleId="Hyperlink"><w:name w:val="Hyperlink"/></w:style></w:styles>'

# ---------- đóng gói ----------
REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/'
doc_rels = [('rIdStyles', 'styles', 'styles.xml'), ('rIdSettings', 'settings', 'settings.xml'), ('rIdHeader', 'header', 'header1.xml'), ('rIdFooter', 'footer', 'footer1.xml'),
            ('rIdHeader0', 'header', 'header0.xml'), ('rIdFooter0', 'footer', 'footer0.xml')] + [(rid, 'image', t) for rid, t in D.rels]
rels_xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">%s</Relationships>'
types = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
         '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>'
         '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'
         '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>'
         '<Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>'
         + ''.join('<Override PartName="/word/header%d.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>'
                   '<Override PartName="/word/footer%d.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>' % (n, n) for n in (0, 1)) + '</Types>')
target = os.path.join(HERE, 'baocao.docx')
with zipfile.ZipFile(target, 'w', zipfile.ZIP_DEFLATED) as z:
    z.writestr('[Content_Types].xml', types)
    z.writestr('_rels/.rels', rels_xml % ('<Relationship Id="rId1" Type="%sofficeDocument" Target="word/document.xml"/>' % REL))
    z.writestr('word/_rels/document.xml.rels', rels_xml % ''.join('<Relationship Id="%s" Type="%s%s" Target="%s"/>' % (i, REL, t, tg) for i, t, tg in doc_rels))
    settings = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:settings %s><w:updateFields w:val="true"/></w:settings>' % NS     # Word tự cập nhật mục lục khi mở
    for name, xml in (('document', document), ('styles', styles), ('settings', settings), ('header1', header), ('footer1', footer), ('header0', empty_h), ('footer0', empty_f)):
        z.writestr('word/%s.xml' % name, xml)
    for name, im in D.media:
        buf = io.BytesIO(); im.save(buf, 'PNG', optimize=True); z.writestr('word/media/' + name, buf.getvalue())
print('OK', target, '| tài liệu:', len(D.cite_order), '| hình:', D.count['fig'], '| bảng:', D.count['tbl'])
