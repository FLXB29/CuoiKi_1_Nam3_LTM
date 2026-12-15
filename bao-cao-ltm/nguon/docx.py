# Các hàm nhỏ sinh ra XML của Word (đoạn văn, tiêu đề, bảng, hình, mã nguồn).
import re, os
from PIL import Image

FONT = '<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman" w:eastAsia="Times New Roman"/>'
MONO = '<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:cs="Consolas" w:eastAsia="Consolas"/>'
TEXT_W = 9071            # bề rộng vùng chữ (twip): A4, lề trái 3 cm, lề phải 2 cm

def esc(s):
    return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')

def rpr(sz=26, b=False, i=False, mono=False, color=None, u=False):
    s = '<w:rPr>' + (MONO if mono else FONT)
    if b: s += '<w:b/><w:bCs/>'
    if i: s += '<w:i/><w:iCs/>'
    if u: s += '<w:u w:val="single"/>'
    if color: s += '<w:color w:val="%s"/>' % color
    return s + '<w:sz w:val="%d"/><w:szCs w:val="%d"/></w:rPr>' % (sz, sz)

def run(text, **k):
    out = ''
    for n, piece in enumerate(text.split('\t')):          # \t trong chuỗi thành dấu tab của Word
        if n: out += '<w:r>%s<w:tab/></w:r>' % rpr(**k)
        if piece: out += '<w:r>%s<w:t xml:space="preserve">%s</w:t></w:r>' % (rpr(**k), esc(piece))
    return out

# ---- trích dẫn: đánh số theo thứ tự xuất hiện lần đầu ----
REFS = {}
cite_order = []
def cite_num(key):
    if key not in REFS: raise SystemExit('Thiếu tài liệu: ' + key)
    if key not in cite_order: cite_order.append(key)
    return cite_order.index(key) + 1

# Ký hiệu trong chuỗi: **đậm**, *nghiêng*, `mã`, [@khoa] = trích dẫn.
TOKEN = re.compile(r'(\*\*.+?\*\*|\*.+?\*|`.+?`|\[@[^\]]+\])')
def runs(text, sz=26, b=False, i=False):
    out = ''
    for part in TOKEN.split(text):
        if not part: continue
        if part.startswith('**'): out += run(part[2:-2], sz=sz, b=True, i=i)
        elif part.startswith('[@'):
            nums = [cite_num(k.strip().lstrip('@')) for k in part[1:-1].split(';')]
            out += run(', '.join('[%d]' % n for n in nums), sz=sz, b=b, i=i)
        elif part.startswith('`'): out += run(part[1:-1], sz=sz - 3, mono=True, b=b)
        elif part.startswith('*'): out += run(part[1:-1], sz=sz, b=b, i=True)
        else: out += run(part, sz=sz, b=b, i=i)
    return out

def para(text='', jc='both', first=567, left=0, hanging=0, sz=26, b=False, i=False, line=360, after=100, before=0, extra='', style=None, raw=None):
    ind = '<w:ind w:left="%d" %s/>' % (left, ('w:hanging="%d"' % hanging) if hanging else ('w:firstLine="%d"' % first))
    ppr = '<w:pPr>%s%s<w:spacing w:before="%d" w:after="%d" w:line="%d" w:lineRule="auto"/>%s<w:jc w:val="%s"/>%s</w:pPr>' % (
        ('<w:pStyle w:val="%s"/>' % style) if style else '', extra, before, after, line, ind, jc, rpr(sz=sz, b=b, i=i))
    return '<w:p>%s%s</w:p>' % (ppr, raw if raw is not None else runs(text, sz=sz, b=b, i=i))

def heading(level, text, page_break=False):
    jc = 'center' if level == 1 else 'left'
    sp = {1: (0, 120), 2: (120, 60), 3: (80, 60)}[level]
    pb = '<w:pageBreakBefore/>' if page_break else ''
    return para(text, jc=jc, first=0, b=True, before=sp[0], after=sp[1], extra=pb + '<w:keepNext/>', style='Heading%d' % level)

def title(text, page_break=True):
    # Tiêu đề trang không vào mục lục (MỤC LỤC, NHẬN XÉT, các DANH MỤC)
    return para(text, jc='center', first=0, b=True, after=200, extra='<w:pageBreakBefore/>' if page_break else '')

count = {'fig': 0, 'tbl': 0}
def caption(kind, text):
    count[kind] += 1
    label = ('Hình %d  ' if kind == 'fig' else 'Bảng %d  ') % count[kind]
    keep = '<w:keepNext/>' if kind == 'tbl' else ''
    sp = (60, 160) if kind == 'fig' else (160, 80)
    return para(label + text, jc='center', first=0, sz=24, i=True, line=276, before=sp[0], after=sp[1], extra=keep, style='HinhCap' if kind == 'fig' else 'BangCap')

# ---- hình ----
rels = []          # (rId, đường dẫn trong gói docx)
media = []         # (tên file trong word/media, ảnh PIL)
def picture(path, width_in, max_h=None):
    src = Image.open(path).convert('RGBA')
    im = Image.new('RGB', src.size, 'white'); im.paste(src, mask=src.split()[3])     # nền trong suốt thành nền trắng
    if im.size[0] > 1700: im = im.resize((1700, round(im.size[1] * 1700 / im.size[0])), Image.LANCZOS)
    w, h = im.size
    if max_h and h / w * width_in > max_h: width_in = max_h * w / h
    n = len(media) + 1; name = 'img%d.png' % n; rid = 'rIdImg%d' % n
    media.append((name, im)); rels.append((rid, 'media/' + name))
    cx = int(width_in * 914400); cy = int(cx * h / w)
    return ('<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="%d" cy="%d"/><wp:docPr id="%d" name="%s"/>'
            '<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="%d" name="%s"/><pic:cNvPicPr/></pic:nvPicPr>'
            '<pic:blipFill><a:blip r:embed="%s"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="%d" cy="%d"/></a:xfrm>'
            '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom>%s</pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>') % (cx, cy, n, name, n, name, rid, cx, cy, '%s')

def figure(path, cap, width_in=6.0, border=False, max_h=6.5):
    ln = '<a:ln w="6350"><a:solidFill><a:srgbClr val="A6A6A6"/></a:solidFill></a:ln>' if border else ''
    pic = picture(path, width_in, max_h) % ln
    return para(jc='center', first=0, line=240, before=120, after=0, extra='<w:keepNext/>', raw=pic) + caption('fig', cap)

# ---- bảng: viền xám nhạt, hàng tiêu đề nền xám như mẫu ----
def cell(text, w, header=False, sz=24):
    shd = '<w:shd w:val="clear" w:color="auto" w:fill="%s"/>' % ('D9D9D9' if header else 'auto')
    ps = ''.join(para(l, jc='left', first=0, sz=sz, b=header, line=300, after=0) for l in text.split('\n'))
    return '<w:tc><w:tcPr><w:tcW w:w="%d" w:type="dxa"/>%s<w:tcMar><w:top w:w="40" w:type="dxa"/><w:left w:w="100" w:type="dxa"/><w:bottom w:w="40" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tcMar></w:tcPr>%s</w:tc>' % (w, shd, ps)

def table(widths, rows, cap=None, sz=24):
    b = ''.join('<w:%s w:val="single" w:sz="4" w:space="0" w:color="A6A6A6"/>' % s for s in ('top', 'left', 'bottom', 'right', 'insideH', 'insideV'))
    x = '<w:tbl><w:tblPr><w:tblW w:w="%d" w:type="dxa"/><w:jc w:val="center"/><w:tblBorders>%s</w:tblBorders><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>%s</w:tblGrid>' % (
        sum(widths), b, ''.join('<w:gridCol w:w="%d"/>' % w for w in widths))
    for ri, row in enumerate(rows):
        x += '<w:tr><w:trPr><w:cantSplit/>%s</w:trPr>%s</w:tr>' % ('<w:tblHeader/>' if ri == 0 else '', ''.join(cell(c, w, header=ri == 0, sz=sz) for c, w in zip(row, widths)))
    return (caption('tbl', cap) if cap else '') + x + '</w:tbl>' + para(first=0, line=240, after=60, sz=12)

def code(text):
    lines = text.strip('\n').split('\n')
    ps = ''.join(para(jc='left', first=0, line=240, after=0, raw=run(l or ' ', sz=17, mono=True)) for l in lines)
    b = ''.join('<w:%s w:val="single" w:sz="4" w:space="0" w:color="A6A6A6"/>' % s for s in ('top', 'left', 'bottom', 'right'))
    return ('<w:tbl><w:tblPr><w:tblW w:w="%d" w:type="dxa"/><w:jc w:val="center"/><w:tblBorders>%s</w:tblBorders><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid><w:gridCol w:w="%d"/></w:tblGrid>'
            '<w:tr><w:trPr><w:cantSplit/></w:trPr><w:tc><w:tcPr><w:tcW w:w="%d" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="F5F5F5"/><w:tcMar><w:top w:w="80" w:type="dxa"/><w:left w:w="120" w:type="dxa"/><w:bottom w:w="80" w:type="dxa"/><w:right w:w="120" w:type="dxa"/></w:tcMar></w:tcPr>%s</w:tc></w:tr></w:tbl>'
            ) % (TEXT_W, b, TEXT_W, TEXT_W, ps) + para(first=0, line=240, after=60, sz=12)

def toc(instr, entries=()):
    # Trường mục lục của Word. entries = [(mức, chữ, số trang)] là nội dung điền sẵn (lấy từ bản PDF);
    # khi mở file, Word hỏi cập nhật và sẽ tính lại số trang theo đúng cách dàn trang của Word.
    begin = ('<w:r><w:fldChar w:fldCharType="begin" w:dirty="true"/></w:r><w:r><w:instrText xml:space="preserve"> %s </w:instrText></w:r>'
             '<w:r><w:fldChar w:fldCharType="separate"/></w:r>') % esc(instr)
    end = '<w:r><w:fldChar w:fldCharType="end"/></w:r>'
    if not entries: return '<w:p>%s%s%s</w:p>' % (begin, run('Bấm chuột phải, chọn Update Field.'), end)
    out = ''
    for n, (level, text, page) in enumerate(entries):
        out += '<w:p><w:pPr><w:pStyle w:val="TOC%d"/></w:pPr>%s%s%s</w:p>' % (
            level, begin if n == 0 else '', run('%s\t%s' % (text, page)), end if n == len(entries) - 1 else '')
    return out
