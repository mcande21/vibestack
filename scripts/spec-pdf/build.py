"""Builds the product specification as a PDF.

Needs pandoc and the Python package weasyprint. Not part of `pnpm check`.
Run from the repository root:
    python3 scripts/spec-pdf/build.py
"""
import html
import os
import re
import subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
src = os.path.join(HERE, "..", "..", "docs", "spec", "01-product-specification.md")
out = os.path.join(HERE, "..", "..", "docs", "spec", "plumbwell-product-specification.pdf")
md = open(src).read()
# cover data
ver = re.search(r"\*\*Version\*\* \| ([^|]+) \|", md).group(1).strip()
date = re.search(r"\*\*Last updated\*\* \| ([^|]+) \|", md).group(1).strip()
status = re.search(r"\*\*Status\*\* \| ([^|]+) \|", md).group(1).strip()
stack = re.search(r"\*\*Core stack:\*\* (.+)", md).group(1).strip()
body = md[md.index("## 1. Summary"):]
body = re.sub(r"\n---\n", "\n", body)
body = body.replace("](../build/", "](docs/build/")
h = subprocess.run(["pandoc","-f","gfm","-t","html5","--no-highlight"],input=body,capture_output=True,text=True,check=True).stdout
# relative doc links -> plain code text
h = re.sub(r'<a href="docs/[^"]*">(.*?)</a>', r"\1", h)
# section wrappers + toc
toc=[]
def hid(m):
    lvl, attrs, text = m.group(1), m.group(2), m.group(3)
    i = re.search(r'id="([^"]+)"', attrs).group(1)
    plain = re.sub(r"<[^>]+>","",text)
    toc.append((int(lvl), i, plain))
    cls = ""
    if lvl=="2": cls=' class="chapter"'
    return f'<h{lvl} id="{i}"{cls}>{text}</h{lvl}>'
h = re.sub(r"<h([23])([^>]*)>(.*?)</h\1>", hid, h, flags=re.S)
# split number from title for h2
def h2(m):
    i, text = m.group(1), m.group(2)
    mm = re.match(r"(\d+)\. (.*)", text, re.S)
    if mm: return f'<h2 id="{i}" class="chapter"><span class="num">{mm.group(1)}</span><span class="ttl">{mm.group(2)}</span></h2>'
    mm = re.match(r"(Appendix [A-Z])\. (.*)", text, re.S)
    if mm: return f'<h2 id="{i}" class="chapter"><span class="num app">{mm.group(1)}</span><span class="ttl">{mm.group(2)}</span></h2>'
    return m.group(0)
h = re.sub(r'<h2 id="([^"]+)" class="chapter">(.*?)</h2>', h2, h, flags=re.S)
# tag tables: requirement tables, wide
def tbl(m):
    t = m.group(0)
    first = re.search(r"<th[^>]*>(.*?)</th>", t, re.S)
    cls=[]
    if first and first.group(1).strip()=="ID": cls.append("req")
    ncol = len(re.findall(r"<th", t.split("</tr>")[0]))
    cls.append(f"c{ncol}")
    return t.replace("<table>", f'<table class="{" ".join(cls)}">',1)
h = re.sub(r"<table>.*?</table>", tbl, h, flags=re.S)
h = re.sub(r"<td>((?:FR|D)-[A-Z]+-\d+)</td>", lambda m: "<td>"+m.group(1).replace("-","\u2011")+"</td>", h)
h = re.sub(r"<td>(P[012])</td>", r'<td class="pri \1">\1</td>', h)
tochtml = "".join(
    f'<li class="l{l}"><a href="#{i}">{html.escape(t)}</a></li>' for l,i,t in toc)
css = open(os.path.join(HERE, "spec.css")).read()
doc = f"""<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>Plumbwell: Product Specification</title><style>{css}</style></head><body>
<section class="cover">
  <div class="mark"><svg viewBox="0 0 40 64" width="34" height="54"><line x1="20" y1="0" x2="20" y2="34" stroke="#fff" stroke-width="1.6"/><path d="M11 34 h18 l-9 28 z" fill="#fff"/></svg></div>
  <div class="brand">Plumbwell</div>
  <h1>Product<br>Specification</h1>
  <p class="tag">A production-grade app from the first prompt, and an agent that builds it straight.</p>
  <div class="meta">
    <div><span>Version</span>{html.escape(ver)}</div>
    <div><span>Date</span>{html.escape(date)}</div>
    <div><span>Stack</span>{html.escape(stack)}</div>
    <div><span>Status</span>{html.escape(status.replace(" (§13)",""))}</div>
  </div>
</section>
<section class="toc"><h2 class="toc-title">Contents</h2><ol>{tochtml}</ol></section>
<main>{h}</main></body></html>"""
from weasyprint import HTML
HTML(string=doc, base_url=HERE).write_pdf(out)
print("wrote", os.path.normpath(out))
