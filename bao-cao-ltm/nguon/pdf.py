# Xuất báo cáo ra PDF không cần Word: dựng HTML -> Chrome in ra PDF -> PyMuPDF đóng đầu trang, chân trang, khung bìa.
# Chạy 2 lượt: lượt 1 để biết mỗi mục nằm ở trang nào, lượt 2 điền số trang vào mục lục.
# Cách chạy: py -3 pdf.py <thư mục chứa PyMuPDF> <file pdf kết quả>
import sys, os, re, json, html, subprocess, pathlib
sys.path.insert(0, sys.argv[1])
import pymupdf
import docx as D
import content as C

HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(HERE)
D.REFS.update(C.REFS)
CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
uri = lambda p: pathlib.Path(os.path.abspath(p)).as_uri()

def inline(text):
    out = ''
    for part in D.TOKEN.split(text):
        if not part: continue
        if part.startswith('**'): out += '<b>%s</b>' % html.escape(part[2:-2])
        elif part.startswith('[@'): out += ', '.join('[%d]' % D.cite_num(k.strip().lstrip('@')) for k in part[1:-1].split(';'))
        elif part.startswith('`'): out += '<code>%s</code>' % html.escape(part[1:-1])
        elif part.startswith('*'): out += '<i>%s</i>' % html.escape(part[1:-1])
        else: out += html.escape(part)
    return out

CSS = '''
@page { size: A4; margin: 25mm 20mm 25mm 30mm; }
body { font-family: "Times New Roman", serif; font-size: 13pt; line-height: 1.5; margin: 0; }
p { margin: 0 0 5pt; text-align: justify; text-indent: 1cm; }
p.li, p.ref { text-indent: 0; } p.ref { text-align: left; margin-bottom: 6pt; line-height: 1.3; }
h1, h2, h3, .title { font-size: 13pt; margin: 0; break-after: avoid; }
h1, .title { text-align: center; margin-bottom: 6pt; } .pb { break-before: page; }
.title { font-weight: bold; margin-bottom: 10pt; }
h2 { margin: 6pt 0 3pt; } h3 { margin: 4pt 0 3pt; }
code { font-family: Consolas, monospace; font-size: 11.5pt; }
.fig { text-align: center; margin: 6pt 0 0; break-inside: avoid; } .fig img { display: inline-block; }
.cap { text-align: center; font-style: italic; font-size: 12pt; line-height: 1.15; break-after: avoid; }
.fig .cap { margin: 3pt 0 8pt; } .tcap { margin: 8pt 0 4pt; }
table.t { border-collapse: collapse; width: 100%; font-size: 12pt; line-height: 1.25; margin-bottom: 8pt; }
table.t td, table.t th { border: 0.75pt solid #a6a6a6; padding: 2pt 5pt; text-align: left; vertical-align: top; }
table.t th { background: #d9d9d9; } table.t tr { break-inside: avoid; } table.t code { font-size: 10.5pt; }
pre { font-family: Consolas, monospace; font-size: 8.5pt; line-height: 1.2; background: #f5f5f5; border: 0.75pt solid #a6a6a6; padding: 4pt 6pt; margin: 2pt 0 8pt; white-space: pre-wrap; break-inside: avoid; }
.toc { display: flex; align-items: baseline; font-weight: bold; line-height: 1.35; margin: 1.5pt 0; }
.toc .d { flex: 1; border-bottom: 1.2pt dotted #000; margin: 0 2pt; position: relative; top: -3pt; }
.toc.l2 { padding-left: 14pt; } .toc.l3 { padding-left: 28pt; } .toc.l4 { font-weight: normal; }
.mk { position: absolute; font-size: 1px; color: #fff; }
.cover { height: 246mm; break-after: page; text-align: center; position: relative; }
.cover div { line-height: 1.5; } .cover .row { display: flex; text-align: left; font-weight: bold; padding-left: 16mm; } .cover .row span:first-child { width: 49mm; }
.sign { display: flex; text-align: center; margin-top: 45pt; } .sign div { flex: 1; }
.dots { border-bottom: 1.2pt dotted #000; height: 21pt; }
'''

def cover():
    x = '<div class="cover"><div style="padding-top:10pt">TRƯỜNG ĐẠI HỌC CÔNG NGHỆ THÔNG TIN</div><div>VÀ TRUYỀN THÔNG VIỆT - HÀN</div><div><b>KHOA KHOA HỌC MÁY TÍNH</b></div>'
    x += '<div style="margin:10pt 0"><img src="%s" style="width:1.55in"></div>' % uri(C.OLD + 'tpl/word/media/image2.png')
    x += '<div style="font-size:22pt"><b>BÁO CÁO</b></div><div style="font-size:30pt;margin:3pt 0 6pt"><b>LẬP TRÌNH MẠNG</b></div><div style="font-size:20pt;margin-bottom:8pt"><b>TÊN ĐỀ TÀI</b></div>'
    x += ''.join('<div style="font-size:14pt"><b>%s</b></div>' % t for t in C.TITLE) + '<div style="height:28pt"></div>'
    for n, (name, code) in enumerate(C.STUDENTS):
        x += '<div class="row"><span>%s</span><span>%s%s - %s</span></div>' % ('Sinh viên thực hiện' if n == 0 else '', ': ' if n == 0 else '&nbsp;&nbsp;', name, code)
    x += '<div class="row"><span>Giảng viên hướng dẫn</span><span>: %s</span></div>' % C.GVHD
    return x + '<div style="position:absolute;bottom:20mm;left:0;right:0"><b><i>%s</i></b></div></div>' % C.DATE

def build_html(pages, marks):
    # pages: {mã đánh dấu: nhãn trang} (rỗng ở lượt 1). Trả về (html, danh sách mục để tra trang).
    D.cite_order.clear()
    items = []                                   # (mã, loại: 1/2/3 = mức tiêu đề, 'fig', 'tbl', chữ hiển thị)
    def mark(kind, text):
        mid = 'M%03dM' % len(items); items.append((mid, kind, text))
        return '<span class="mk">%s</span>' % mid if marks else ''
    body = ''; nfig = ntbl = 0; first = True
    for blk in C.B:
        k = blk[0]
        if k == 'h1': body += '<h1 class="%s">%s%s</h1>' % ('' if first else 'pb', mark(1, blk[1]), html.escape(blk[1])); first = False
        elif k in ('h2', 'h3'): body += '<%s>%s%s</%s>' % (k, mark(int(k[1]), blk[1]), html.escape(blk[1]), k)
        elif k == 'p': body += '<p>%s</p>' % inline(blk[1])
        elif k == 'ul': body += ''.join('<p class="li">– %s</p>' % inline(t) for t in blk[1])
        elif k == 'fig':
            nfig += 1; o = blk[3]; cap = 'Hình %d  %s' % (nfig, blk[2])
            border = 'border:0.75pt solid #a6a6a6;' if o.get('border') else ''
            body += '<div class="fig"><img src="%s" style="width:%sin;max-height:6.5in;%s"><div class="cap">%s%s</div></div>' % (uri(blk[1]), o.get('width_in', 6.0), border, mark('fig', cap), html.escape(cap))
        elif k == 'tbl':
            ntbl += 1; cap = 'Bảng %d  %s' % (ntbl, blk[1]); total = sum(blk[2])
            cols = ''.join('<col style="width:%.1f%%">' % (w * 100 / total) for w in blk[2])
            rows = ''.join('<tr>%s</tr>' % ''.join('<%s>%s</%s>' % ('th' if r == 0 else 'td', inline(c), 'th' if r == 0 else 'td') for c in row) for r, row in enumerate(blk[3]))
            keep = ' style="break-inside:avoid"' if len(blk[3]) <= 7 else ''          # bảng ngắn: không để vắt sang trang
            body += '<div%s><div class="cap tcap">%s%s</div><table class="t">%s%s</table></div>' % (keep, mark('tbl', cap), html.escape(cap), cols, rows)
        elif k == 'code': body += '<pre>%s</pre>' % html.escape(blk[1].strip('\n'))
        elif k == 'refs': body += ''.join('<p class="ref"><b>[%d]</b> %s</p>' % (n, inline(C.REFS[key])) for n, key in enumerate(list(D.cite_order), 1))
    def toc(kinds):
        out = ''
        for mid, kind, text in [('THANKS', 1, 'LỜI CẢM ƠN')] + items:
            if kind in kinds: out += '<div class="toc l%s"><span>%s</span><span class="d"></span><span>%s</span></div>' % (kind if kind in (1, 2, 3) else 4, html.escape(text), pages.get(mid, '0'))
        return out
    front = '<h1>%sLỜI CẢM ƠN</h1>' % ('<span class="mk">THANKS</span>' if marks else '') + ''.join('<p>%s</p>' % html.escape(t) for t in C.THANKS)
    front += '<div style="margin-left:50%%;text-align:center;margin-top:12pt"><b><i>%s</i></b><br><i>Người thực hiện</i></div>' % C.DATE
    front += '<div class="sign">%s</div>' % ''.join('<div>%s</div>' % n for n in C.SIGN)
    front += '<div class="title pb">NHẬN XÉT CỦA GIÁO VIÊN HƯỚNG DẪN</div>' + '<div class="dots"></div>' * 17 + '<div style="margin-left:55%;text-align:center;margin-top:16pt"><b>Chữ kí của GVHD</b></div>'
    front += '<div class="title pb">MỤC LỤC</div>' + toc((1, 2, 3))
    abbr = ''.join('<tr><td>%d</td><td>%s</td><td>%s</td><td>%s</td></tr>' % ((n + 1,) + r) for n, r in enumerate(C.ABBR))
    front += '<div class="title pb">DANH MỤC CÁC TỪ VIẾT TẮT</div><table class="t"><col style="width:8%"><col style="width:16%"><col style="width:38%"><col style="width:38%"><tr><th>STT</th><th>Từ viết tắt</th><th>Từ đầy đủ</th><th>Ý nghĩa</th></tr>' + abbr + '</table>'
    front += '<div class="title pb">DANH MỤC HÌNH ẢNH</div>' + toc(('fig',)) + '<div class="title pb">DANH MỤC BẢNG BIỂU</div>' + toc(('tbl',))
    front += '<div class="pb"><span class="mk">%s</span></div>' % 'BODYSTART' if marks else '<div class="pb"></div>'
    page = '<!doctype html><html lang="vi"><head><meta charset="utf-8"><style>%s</style></head><body>%s%s%s%s</body></html>' % (CSS, cover(), cover(), front, body)
    return page, items

def print_pdf(page_html, out):
    src = os.path.join(HERE, '_report.html'); open(src, 'w', encoding='utf8').write(page_html)
    r = subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--no-first-run', '--no-pdf-header-footer', '--user-data-dir=' + os.path.join(os.environ['TEMP'], 'codemeet-fig-profile'),
                        '--print-to-pdf=' + out, uri(src)], capture_output=True, text=True)
    if not os.path.exists(out): raise SystemExit('Chrome không in được PDF: ' + r.stderr[-400:])

def roman(n):
    out = ''
    for v, s in ((10, 'x'), (9, 'ix'), (5, 'v'), (4, 'iv'), (1, 'i')):
        while n >= v: out += s; n -= v
    return out

# ---------- lượt 1: tìm trang của từng mục ----------
tmp = os.path.join(HERE, '_pass1.pdf')
page_html, items = build_html({}, marks=True)
print_pdf(page_html, tmp)
doc = pymupdf.open(tmp)
where = {}
for n, pg in enumerate(doc):
    for m in re.findall(r'M\d{3}M|THANKS|BODYSTART', pg.get_text()): where.setdefault(m, n)
doc.close(); os.remove(tmp)
body_start = where['BODYSTART']                 # trang (đếm từ 0) bắt đầu phần thân
label = lambda n: str(n - body_start + 1) if n >= body_start else roman(n)
pages = {m: label(n) for m, n in where.items()}
missing = [t for m, _, t in items if m not in pages]
if missing: raise SystemExit('Không tìm thấy trang của: %s' % missing)

# ---------- lượt 2: in bản chính, đóng đầu trang / chân trang / khung bìa ----------
out = os.path.abspath(sys.argv[2])
page_html, items = build_html(pages, marks=False)
raw = os.path.join(HERE, '_pass2.pdf'); print_pdf(page_html, raw)
doc = pymupdf.open(raw)
F = {'tr': 'C:/Windows/Fonts/times.ttf', 'ti': 'C:/Windows/Fonts/timesi.ttf'}
L, R, W, H = 85.0, 595.3 - 56.7, 595.3, 841.9
BLUE = (0.12, 0.23, 0.58)
for n, pg in enumerate(doc):
    if n < 2:                                    # hai trang bìa: khung đôi màu xanh
        pg.draw_rect(pymupdf.Rect(34, 34, W - 34, H - 34), color=BLUE, width=2.4)
        pg.draw_rect(pymupdf.Rect(38.5, 38.5, W - 38.5, H - 38.5), color=BLUE, width=0.8)
        continue
    pg.insert_text((L, 50), 'LẬP TRÌNH MẠNG', fontname='tr', fontfile=F['tr'], fontsize=12)
    pg.draw_line((L, 54), (R, 54), width=0.9)
    pg.draw_line((L, H - 58), (R, H - 58), width=2.0); pg.draw_line((L, H - 55), (R, H - 55), width=0.6)
    if C.FOOTER: pg.insert_text((L, H - 42), C.FOOTER, fontname='ti', fontfile=F['ti'], fontsize=12)
    txt = 'Trang ' + label(n)
    pg.insert_text((R - pymupdf.Font(fontfile=F['tr']).text_length(txt, 12), H - 42), txt, fontname='tr', fontfile=F['tr'], fontsize=12)
total = len(doc)
doc.save(out, garbage=3, deflate=True); doc.close(); os.remove(raw); os.remove(os.path.join(HERE, '_report.html'))
toc = [(kind, text, pages[m]) for m, kind, text in [('THANKS', 1, 'LỜI CẢM ƠN')] + items]
json.dump(toc, open(os.path.join(HERE, 'toc.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
print('OK', out, '| tổng số trang:', total, '| phần thân:', total - body_start, 'trang | tài liệu:', len(D.cite_order))
