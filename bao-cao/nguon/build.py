# Dựng báo cáo .docx từ file mẫu: giữ bìa, kiểu chữ, đầu/chân trang của mẫu; thay toàn bộ nội dung.
import re, os, sys, shutil, zipfile
from PIL import Image
from content import BLOCKS, REFS, ABBR, TITLE, TITLE_HEADER, GVHD, DATE_COVER, THANKS

HERE = os.path.dirname(os.path.abspath(__file__))
TPL = os.path.join(HERE, 'tpl')
OUT = os.path.join(HERE, 'out')
if os.path.exists(OUT): shutil.rmtree(OUT)
shutil.copytree(TPL, OUT)

TNR = '<w:rFonts w:ascii="Times New Roman" w:cs="Times New Roman" w:eastAsia="Times New Roman" w:hAnsi="Times New Roman"/>'
MONO = '<w:rFonts w:ascii="Consolas" w:cs="Consolas" w:eastAsia="Consolas" w:hAnsi="Consolas"/>'

def esc(s):
    return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')

# ---------- trích dẫn: đánh số theo thứ tự xuất hiện lần đầu ----------
cite_order = []
def cite_num(key):
    if key not in REFS: raise SystemExit('Thiếu tài liệu: ' + key)
    if key not in cite_order: cite_order.append(key)
    return cite_order.index(key) + 1

def rpr(sz=26, b=False, i=False, mono=False, color=None):
    s = '<w:rPr>' + (MONO if mono else TNR)
    if b: s += '<w:b w:val="1"/><w:bCs w:val="1"/>'
    if i: s += '<w:i w:val="1"/><w:iCs w:val="1"/>'
    if color: s += '<w:color w:val="%s"/>' % color
    s += '<w:sz w:val="%d"/><w:szCs w:val="%d"/></w:rPr>' % (sz, sz)
    return s

def run(text, **k):
    return '<w:r>%s<w:t xml:space="preserve">%s</w:t></w:r>' % (rpr(**k), esc(text))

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

def para(text, jc='both', first=720, left=0, hanging=0, sz=26, b=False, i=False, line=360, after=80, before=0, extra='', keep=False):
    ind = '<w:ind w:left="%d" %s/>' % (left, ('w:hanging="%d"' % hanging) if hanging else ('w:firstLine="%d"' % first))
    ppr = '<w:pPr>%s%s<w:spacing w:before="%d" w:after="%d" w:line="%d" w:lineRule="auto"/>%s<w:jc w:val="%s"/>%s</w:pPr>' % (
        '<w:keepNext w:val="1"/>' if keep else '', extra, before, after, line, ind, jc, rpr(sz=sz, b=b, i=i))
    return '<w:p>%s%s</w:p>' % (ppr, runs(text, sz=sz, b=b, i=i))

def heading(level, text, numbered=True, page_break=False):
    sz = 36 if level == 1 else 26
    num = '<w:numPr><w:ilvl w:val="%d"/><w:numId w:val="2"/></w:numPr>' % (level - 1) if numbered else ''
    jc = 'center' if level == 1 else 'both'
    left = 0 if level < 3 else 360
    sp = {1: (0, 360), 2: (240, 120), 3: (160, 80)}[level]
    ppr = '<w:pPr><w:pStyle w:val="Heading%d"/>%s%s<w:spacing w:before="%d" w:after="%d" w:line="360" w:lineRule="auto"/><w:ind w:left="%d" w:firstLine="0"/><w:jc w:val="%s"/>%s</w:pPr>' % (
        level, '<w:pageBreakBefore w:val="1"/>' if page_break else '', num, sp[0], sp[1], left, jc, rpr(sz=sz, b=True, color='000000'))
    return '<w:p>%s%s</w:p>' % (ppr, run(text, sz=sz, b=True, color='000000'))

counters = {'chap': 0, 'fig': 0, 'tbl': 0}
def caption(kind, text):
    counters[kind] += 1
    label = ('Hình' if kind == 'fig' else 'Bảng') + ' %d-%d. ' % (counters['chap'], counters[kind])
    style = 'Heading4' if kind == 'fig' else 'Heading5'
    sp = (80, 200) if kind == 'fig' else (200, 80)
    ppr = '<w:pPr><w:pStyle w:val="%s"/>%s<w:spacing w:before="%d" w:after="%d" w:line="276" w:lineRule="auto"/><w:ind w:left="0" w:firstLine="0"/><w:jc w:val="center"/>%s</w:pPr>' % (
        style, '<w:keepNext w:val="1"/>' if kind == 'tbl' else '<w:keepNext w:val="0"/>', sp[0], sp[1], rpr(sz=24, b=True, i=True, color='000000'))
    return '<w:p>%s%s</w:p>' % (ppr, run(label + text, sz=24, b=True, i=True, color='000000'))

# ---------- hình ảnh ----------
rels = []   # (rId, target)
img_id = [100]
def trim_bottom(path):
    im = Image.open(path).convert('RGB'); w, h = im.size; px = im.load(); bg = px[w - 1, h - 1]
    y = h - 1
    while y > 0:
        if any(px[x, y] != bg for x in range(0, w, 7)): break
        y -= 1
    return im.crop((0, 0, w, min(h, y + 40))) if y < h - 60 else im

def figure(src, cap, width_in=6.3, border=False, trim=False):
    img_id[0] += 1; n = img_id[0]
    name = 'rep%d.png' % n
    im = trim_bottom(os.path.join(HERE, src)) if trim else Image.open(os.path.join(HERE, src)).convert('RGB')
    if im.size[0] > 1800: im = im.resize((1800, round(im.size[1] * 1800 / im.size[0])), Image.LANCZOS)
    im.save(os.path.join(OUT, 'word', 'media', name), optimize=True)
    w, h = im.size
    if h / w * width_in > 6.9: width_in = 6.9 * w / h
    cx = int(width_in * 914400); cy = int(cx * h / w)
    rid = 'rIdR%d' % n; rels.append((rid, 'media/' + name))
    ln = '<a:ln w="6350"><a:solidFill><a:srgbClr val="B8BFCC"/></a:solidFill></a:ln>' if border else '<a:ln/>'
    drawing = ('<w:drawing><wp:inline distB="0" distT="0" distL="0" distR="0"><wp:extent cx="%d" cy="%d"/><wp:effectExtent b="0" l="0" r="0" t="0"/>'
               '<wp:docPr id="%d" name="%s"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic>'
               '<pic:nvPicPr><pic:cNvPr id="%d" name="%s"/><pic:cNvPicPr preferRelativeResize="0"/></pic:nvPicPr><pic:blipFill><a:blip r:embed="%s"/>'
               '<a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="%d" cy="%d"/></a:xfrm>'
               '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom>%s</pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing>') % (cx, cy, n, name, n, name, rid, cx, cy, ln)
    p = '<w:p><w:pPr><w:keepNext w:val="1"/><w:spacing w:before="160" w:after="0" w:line="240" w:lineRule="auto"/><w:jc w:val="center"/></w:pPr><w:r>%s</w:r></w:p>' % drawing
    return p + caption('fig', cap)

# ---------- bảng ----------
def cell(text, w, header=False, sz=24, jc='left', fill=None, mono=False):
    shd = '<w:shd w:val="clear" w:color="auto" w:fill="%s"/>' % (fill or ('E8EDF8' if header else 'auto'))
    ps = ''
    for line in text.split('\n'):
        body = run(line, sz=sz, mono=True) if mono else runs(line, sz=sz, b=header)
        ps += '<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="276" w:lineRule="auto"/><w:jc w:val="%s"/>%s</w:pPr>%s</w:p>' % ('center' if header else jc, rpr(sz=sz, b=header), body)
    return '<w:tc><w:tcPr><w:tcW w:w="%d" w:type="dxa"/>%s<w:tcMar><w:top w:w="60" w:type="dxa"/><w:left w:w="100" w:type="dxa"/><w:bottom w:w="60" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tcMar><w:vAlign w:val="center"/></w:tcPr>%s</w:tc>' % (w, shd, ps)

def table(widths, rows, header=True, cap=None, sz=24):
    total = sum(widths)
    b = ''.join('<w:%s w:val="single" w:sz="4" w:space="0" w:color="000000"/>' % s for s in ('top', 'left', 'bottom', 'right', 'insideH', 'insideV'))
    x = '<w:tbl><w:tblPr><w:tblW w:w="%d" w:type="dxa"/><w:jc w:val="center"/><w:tblBorders>%s</w:tblBorders><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>%s</w:tblGrid>' % (
        total, b, ''.join('<w:gridCol w:w="%d"/>' % w for w in widths))
    for ri, row in enumerate(rows):
        h = header and ri == 0
        x += '<w:tr><w:trPr><w:cantSplit w:val="1"/>%s</w:trPr>%s</w:tr>' % ('<w:tblHeader w:val="1"/>' if h else '', ''.join(cell(c, w, header=h, sz=sz) for c, w in zip(row, widths)))
    x += '</w:tbl>'
    spacer = '<w:p><w:pPr><w:spacing w:before="0" w:after="120" w:line="240" w:lineRule="auto"/></w:pPr></w:p>'
    return (caption('tbl', cap) if cap else '') + x + spacer

def code(text):
    lines = text.strip('\n').split('\n')
    ps = ''.join('<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/><w:jc w:val="left"/></w:pPr>%s</w:p>' % run(re.sub(r' {3,}//', '  //', l) if l else ' ', sz=16, mono=True) for l in lines)
    b = ''.join('<w:%s w:val="single" w:sz="4" w:space="0" w:color="B8BFCC"/>' % s for s in ('top', 'left', 'bottom', 'right'))
    x = ('<w:tbl><w:tblPr><w:tblW w:w="9200" w:type="dxa"/><w:jc w:val="center"/><w:tblBorders>%s</w:tblBorders><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid><w:gridCol w:w="9200"/></w:tblGrid>'
         '<w:tr><w:trPr><w:cantSplit w:val="1"/></w:trPr><w:tc><w:tcPr><w:tcW w:w="9200" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="F5F6F8"/><w:tcMar><w:top w:w="100" w:type="dxa"/><w:left w:w="140" w:type="dxa"/><w:bottom w:w="100" w:type="dxa"/><w:right w:w="140" w:type="dxa"/></w:tcMar></w:tcPr>%s</w:tc></w:tr></w:tbl>') % (b, ps)
    return x + '<w:p><w:pPr><w:spacing w:before="0" w:after="120" w:line="240" w:lineRule="auto"/></w:pPr></w:p>'

def bullets(items):
    out = ''
    for it in items:
        out += para(it, left=1080, hanging=360, after=40, extra='<w:numPr><w:ilvl w:val="0"/><w:numId w:val="4"/></w:numPr>')
    return out

def toc(instr):
    r = '<w:r><w:fldChar w:fldCharType="begin" w:dirty="true"/></w:r><w:r><w:instrText xml:space="preserve"> %s </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r>%s<w:r><w:fldChar w:fldCharType="end"/></w:r>' % (
        esc(instr), run('Bấm chuột phải vào đây và chọn Update Field để cập nhật.', sz=26))
    return '<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/><w:rPr><w:sz w:val="2"/><w:szCs w:val="2"/></w:rPr></w:pPr>%s</w:p>' % r

def front_title(text, page_break=True):
    pb = '<w:pageBreakBefore w:val="1"/>' if page_break else ''
    return '<w:p><w:pPr>%s<w:spacing w:before="0" w:after="240" w:line="360" w:lineRule="auto"/><w:jc w:val="center"/>%s</w:pPr>%s</w:p>' % (pb, rpr(sz=36, b=True), run(text, sz=36, b=True))

# ---------- đọc mẫu ----------
doc = open(os.path.join(TPL, 'word', 'document.xml'), encoding='utf8').read()
head = doc[:doc.index('<w:body>') + 8]
body = doc[doc.index('<w:body>') + 8: doc.index('</w:body>')]
toks = re.findall(r'<w:tbl>.*?</w:tbl>|<w:p[ >].*?</w:p>|<w:sectPr.*?</w:sectPr>', body, flags=re.S)

def settext(xml, old, new):
    assert old in xml, old
    return xml.replace(old, esc(new))

front = toks[0:58]            # bìa chính, bìa phụ, nhận xét, lời cảm ơn
for i in (6, 22):  front[i] = settext(front[i], 'ĐỒ ÁN CƠ SỞ 3', 'ĐỒ ÁN CƠ SỞ 4')
for i in (7, 23):
    front[i] = settext(front[i], 'ĐỀ TÀI: GIÁM SÁT CHẤT LƯỢNG KHÔNG KHÍ VÀ CHIA SẺ DỮ LIỆU CỘNG ĐỒNG', 'ĐỀ TÀI: ' + TITLE)
    front[i] = front[i].replace('<w:sz w:val="40"/><w:szCs w:val="40"/>', '<w:sz w:val="34"/><w:szCs w:val="34"/>')
for i in (6, 22): front[i] = front[i].replace('<w:sz w:val="56"/><w:szCs w:val="56"/>', '<w:sz w:val="56"/><w:szCs w:val="56"/>')
for i in (12, 28): front[i] = settext(front[i], 'PGS.TS. HUỲNH NGỌC THỌ', GVHD)
for i in (15, 29): front[i] = settext(front[i], 'Đà Nẵng, tháng 5 năm 2026', DATE_COVER)
# bỏ bớt 2 dòng trống trên bìa vì tên đề tài dài hơn mẫu
for i in (10, 11, 26, 27): front[i] = ''
def replace_par_text(xml, new):
    first = re.search(r'<w:t[^>]*>[^<]*</w:t>', xml)
    return xml[:first.start()] + '<w:t xml:space="preserve">%s</w:t>' % esc(new) + re.sub(r'<w:t[^>]*>[^<]*</w:t>', '', xml[first.end():])
front[16] = front[16].replace('<w:pPr>', '<w:pPr><w:pageBreakBefore w:val="1"/>', 1)
front[48] = replace_par_text(front[48], THANKS[0])
front[49] = replace_par_text(front[49], THANKS[1])

sect_front = toks[138]        # đoạn rỗng mang sectPr kết thúc phần mở đầu
sect_final = toks[666]

# ---------- phần danh mục ----------
lists = front_title('MỤC LỤC', page_break=False) + toc('TOC \\h \\z \\t "Heading 1,1,Heading 2,2,Heading 3,3"')
lists += front_title('DANH MỤC CÁC TỪ VIẾT TẮT')
lists += table([2200, 6860], [['Viết tắt', 'Nội dung']] + [list(r) for r in ABBR], sz=26)
lists += front_title('DANH MỤC HÌNH ẢNH') + toc('TOC \\h \\z \\t "Heading 4,4"')
lists += front_title('DANH MỤC BẢNG') + toc('TOC \\h \\z \\t "Heading 5,5"')

# ---------- thân báo cáo ----------
out = ''
first_h1 = True
for blk in BLOCKS:
    kind = blk[0]
    if kind == 'h1':
        counters['chap'] += 1; counters['fig'] = 0; counters['tbl'] = 0
        out += heading(1, blk[1], numbered=True, page_break=True)
    elif kind == 'h1x':
        out += heading(1, blk[1], numbered=False, page_break=not first_h1); first_h1 = False
    elif kind == 'h2': out += heading(2, blk[1])
    elif kind == 'h3': out += heading(3, blk[1])
    elif kind == 'hb': out += para(blk[1], first=0, b=True, before=160, keep=True)
    elif kind == 'p': out += para(blk[1])
    elif kind == 'ul': out += bullets(blk[1])
    elif kind == 'fig': out += figure(blk[1], blk[2], **(blk[3] if len(blk) > 3 else {}))
    elif kind == 'tbl': out += table(blk[2], blk[3], cap=blk[1])
    elif kind == 'code': out += code(blk[1])
    elif kind == 'refs':
        for n, key in enumerate(cite_order, 1):
            out += para('[%d]  %s' % (n, REFS[key]), first=0, left=620, hanging=620, after=100, line=312)
    else: raise SystemExit('Khối lạ: ' + kind)
unused = [k for k in REFS if k not in cite_order]
if unused: raise SystemExit('Tài liệu chưa được trích trong bài: ' + ', '.join(unused))

new_doc = head + ''.join(front) + lists + sect_front + out + sect_final + '</w:body></w:document>'
open(os.path.join(OUT, 'word', 'document.xml'), 'w', encoding='utf8').write(new_doc)

# ---------- quan hệ, ảnh cũ ----------
rp = os.path.join(OUT, 'word', '_rels', 'document.xml.rels')
r = open(rp, encoding='utf8').read()
keep = []
for m in re.finditer(r'<Relationship [^>]*/>', r):
    s = m.group(0)
    if '/hyperlink"' in s: continue
    if '/image"' in s and 'media/image2.png' not in s: continue
    keep.append(s)
keep += ['<Relationship Id="%s" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="%s"/>' % x for x in rels]
open(rp, 'w', encoding='utf8').write(r[:r.index('<Relationship ')] + ''.join(keep) + '</Relationships>')
for f in os.listdir(os.path.join(OUT, 'word', 'media')):
    if f.startswith('image') and f != 'image2.png': os.remove(os.path.join(OUT, 'word', 'media', f))

# ---------- đầu trang, chân trang ----------
hp = os.path.join(OUT, 'word', 'header2.xml'); h = open(hp, encoding='utf8').read()
h = settext(h, 'PGS.TS. HUỲNH NGỌC THỌ', GVHD)
h = settext(h, 'Giám sát chất lượng không khí và chia sẻ dữ liệu cộng đồng', TITLE_HEADER)
open(hp, 'w', encoding='utf8').write(h)

# ---------- đánh số chương: dấu cách thay cho tab sau "CHƯƠNG 1:" ----------
npth = os.path.join(OUT, 'word', 'numbering.xml'); nx = open(npth, encoding='utf8').read()
a = nx.index('<w:abstractNum w:abstractNumId="2"'); b2 = nx.index('</w:abstractNum>', a)
seg = nx[a:b2]
seg = seg.replace('<w:lvlText w:val="CHƯƠNG %1:"/><w:lvlJc w:val="right"/>', '<w:suff w:val="space"/><w:lvlText w:val="CHƯƠNG %1:"/><w:lvlJc w:val="left"/>', 1)
seg = seg.replace('<w:lvlText w:val="%1.%2."/><w:lvlJc w:val="right"/>', '<w:suff w:val="space"/><w:lvlText w:val="%1.%2."/><w:lvlJc w:val="left"/>', 1)
seg = seg.replace('<w:lvlText w:val="%1.%2.%3."/><w:lvlJc w:val="right"/>', '<w:suff w:val="space"/><w:lvlText w:val="%1.%2.%3."/><w:lvlJc w:val="left"/>', 1)
assert seg.count('<w:suff') == 3
open(npth, 'w', encoding='utf8').write(nx[:a] + seg + nx[b2:])

# ---------- kiểu chữ cho mục lục ----------
sp = os.path.join(OUT, 'word', 'styles.xml'); st = open(sp, encoding='utf8').read()
def toc_style(n, left, bold):
    return ('<w:style w:type="paragraph" w:styleId="TOC%d"><w:name w:val="toc %d"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:uiPriority w:val="39"/>'
            '<w:pPr><w:tabs><w:tab w:val="right" w:leader="dot" w:pos="9350"/></w:tabs><w:spacing w:before="40" w:after="40" w:line="312" w:lineRule="auto"/><w:ind w:left="%d" w:right="360"/></w:pPr>'
            '<w:rPr>%s%s<w:sz w:val="26"/><w:szCs w:val="26"/></w:rPr></w:style>') % (n, n, left, TNR, '<w:b w:val="1"/><w:bCs w:val="1"/>' if bold else '')
extra = toc_style(1, 0, True) + toc_style(2, 280, False) + toc_style(3, 560, False) + toc_style(4, 0, False) + toc_style(5, 0, False)
h5 = st.index('w:styleId="Heading5"'); h5r = st.index('<w:rPr>', h5) + 7
st = st[:h5r] + '<w:b w:val="1"/><w:bCs w:val="1"/><w:i w:val="1"/><w:iCs w:val="1"/>' + st[h5r:]
st = st.replace('</w:styles>', extra + '</w:styles>')
open(sp, 'w', encoding='utf8').write(st)

# ---------- đóng gói ----------
target = os.path.join(HERE, 'baocao.docx')
if os.path.exists(target): os.remove(target)
with zipfile.ZipFile(target, 'w', zipfile.ZIP_DEFLATED) as z:
    z.write(os.path.join(OUT, '[Content_Types].xml'), '[Content_Types].xml')
    for root, dirs, files in os.walk(OUT):
        for f in files:
            full = os.path.join(root, f); arc = os.path.relpath(full, OUT).replace('\\', '/')
            if arc != '[Content_Types].xml': z.write(full, arc)
print('OK', target, 'refs:', len(cite_order), 'figs/tables in last chapter:', counters)
