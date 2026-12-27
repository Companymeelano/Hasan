"""Regenerate the optional installer SVG sources with Vazirmatn outlines.

The normal npm build only needs sharp and the committed SVGs. To edit the artwork,
install `fonttools[woff]` and `uharfbuzz` in Python, then run this script.
"""

from pathlib import Path
from io import BytesIO
import re

import uharfbuzz as hb
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
DEST = ROOT / 'installer'
FONTS = ROOT / 'node_modules' / '@fontsource' / 'vazirmatn' / 'files'


def path_text(text, x, y, size, color, *, weight=700, script='arabic', anchor='middle', tracking=0):
    font_path = FONTS / f'vazirmatn-{script}-{weight}-normal.woff'
    font = TTFont(font_path)
    glyphs = font.getGlyphSet()
    order = font.getGlyphOrder()
    font.flavor = None
    data = BytesIO()
    font.save(data)
    face = hb.Face(data.getvalue())
    shaping = hb.Font(face)
    shaping.scale = (face.upem, face.upem)
    buffer = hb.Buffer()
    buffer.add_str(text)
    buffer.guess_segment_properties()
    hb.shape(shaping, buffer, {'kern': True})
    advances = [position.x_advance for position in buffer.glyph_positions]
    width = (sum(advances) + tracking * max(0, len(advances) - 1)) * size / face.upem
    offset = {'start': 0, 'middle': -width / 2, 'end': -width}[anchor]
    commands = []
    for index, (info, position) in enumerate(zip(buffer.glyph_infos, buffer.glyph_positions)):
        pen = SVGPathPen(glyphs)
        transform = TransformPen(pen, (size / face.upem, 0, 0, -size / face.upem,
                                       x + offset + (position.x_offset + index * tracking) * size / face.upem,
                                       y - position.y_offset * size / face.upem))
        glyphs[order[info.codepoint]].draw(transform)
        if pen.getCommands():
            commands.append(pen.getCommands())
        x += position.x_advance * size / face.upem
    return f'<path fill="{color}" d="{" ".join(commands)}"/>'


def write(name, width, height, body):
    (DEST / name).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}">\n{body}\n</svg>\n', encoding='utf-8')


def logo(x, y, scale):
    svg = (ROOT / 'public' / 'logo.svg').read_text(encoding='utf-8')
    content = re.search(r'<svg[^>]*>(.*)</svg>', svg, re.S).group(1)
    return f'<g transform="translate({x} {y}) scale({scale})">{content}</g>'


DEST.mkdir(exist_ok=True)

wizard = '''<defs>
  <linearGradient id="base" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#101827"/><stop offset=".58" stop-color="#142139"/><stop offset="1" stop-color="#0d1525"/></linearGradient>
  <radialGradient id="glow" cx=".5" cy=".36" r=".75"><stop stop-color="#e8bc69" stop-opacity=".13"/><stop offset=".54" stop-color="#e8bc69" stop-opacity=".03"/><stop offset="1" stop-color="#e8bc69" stop-opacity="0"/></radialGradient>
  <linearGradient id="line" x1="0" y1="0" x2="1" y2="0" gradientUnits="objectBoundingBox"><stop stop-color="#e8bc69" stop-opacity="0"/><stop offset=".5" stop-color="#e8bc69" stop-opacity=".9"/><stop offset="1" stop-color="#e8bc69" stop-opacity="0"/></linearGradient>
  <pattern id="dots" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".75" fill="#e8bc69" opacity=".19"/></pattern>
</defs>
<path fill="url(#base)" d="M0 0h328v628H0z"/>
<path fill="url(#glow)" d="M0 0h328v628H0z"/>
<path fill="url(#dots)" opacity=".55" d="M0 0h328v628H0z"/>
<path d="M12 79V14h68m168 0h68v65M12 549v65h68m168 0h68v-65" fill="none" stroke="#e8bc69" stroke-opacity=".48" stroke-width="1.3"/>
<path d="M0 0h328v4H0zM0 624h328v4H0z" fill="#e8bc69" opacity=".57"/>
<path d="M164 29 232 68v79l-68 39-68-39V68l68-39Zm0 16 54 31v63l-54 31-54-31V76l54-31Z" fill="none" stroke="#e8bc69" stroke-opacity=".15" stroke-width="1.2"/>
<path d="M164 448 268 508v120l-104 60-104-60V508l104-60Zm0 21 86 50v99l-86 50-86-50v-99l86-50Z" fill="none" stroke="#e8bc69" stroke-opacity=".13" stroke-width="1.1"/>
<circle cx="164" cy="115" r="84" fill="#101827" opacity=".71"/>
<circle cx="164" cy="115" r="84" fill="none" stroke="#e8bc69" stroke-opacity=".21" stroke-width="1.3"/>
<circle cx="164" cy="115" r="72" fill="none" stroke="#e8bc69" stroke-opacity=".15" stroke-width="1" stroke-dasharray="2 7"/>
'''
wizard += logo(94, 45, 1.46) + '\n'
wizard += path_text('آل ناصر', 164, 265, 42, '#f4d790') + '\n'
wizard += path_text('AL NASER', 164, 295, 13, '#e8bc69', script='latin', tracking=190) + '\n'
wizard += path_text('پخش مواد غذایی', 164, 336, 19, '#d9e2ee', weight=400) + '\n'
wizard += '<path d="M54 363h220" stroke="url(#line)" stroke-width="1.4"/><circle cx="164" cy="363" r="3" fill="#e8bc69"/>\n'
wizard += path_text('مدیریت فروش', 164, 402, 23, '#f4d790') + '\n'
wizard += path_text('فاکتور • انبار • حسابداری', 164, 438, 13, '#aab9cd', weight=400) + '\n'
wizard += '<path d="M92 487h144" stroke="#e8bc69" stroke-opacity=".25"/><circle cx="164" cy="487" r="2" fill="#e8bc69"/>\n'
wizard += path_text('OFFLINE  /  LOCAL', 164, 527, 10, '#e8bc69', script='latin', tracking=95) + '\n'
wizard += path_text('WINDOWS', 164, 551, 9, '#8fa1ba', weight=400, script='latin', tracking=135) + '\n'
write('wizard.svg', 328, 628, wizard)

header = '''<defs><linearGradient id="base" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#17253b"/><stop offset="1" stop-color="#101827"/></linearGradient><linearGradient id="line" x1="0" y1="0" x2="1" y2="0" gradientUnits="objectBoundingBox"><stop stop-color="#e8bc69" stop-opacity="0"/><stop offset=".6" stop-color="#e8bc69" stop-opacity=".9"/><stop offset="1" stop-color="#e8bc69" stop-opacity=".15"/></linearGradient><pattern id="dots" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".75" fill="#e8bc69" opacity=".18"/></pattern></defs>
<path fill="url(#base)" d="M0 0h300v114H0z"/><path fill="url(#dots)" d="M0 0h300v114H0z"/>
<path d="M240-32 302 4v72l-62 36-62-36V4l62-36Zm0 15 49 29v55l-49 29-49-29V12l49-29Z" fill="none" stroke="#e8bc69" stroke-opacity=".13"/>
<path d="M12 0h288v3H12zM12 111h288v3H12z" fill="#e8bc69" opacity=".45"/>
<path d="M69 82h209" stroke="url(#line)" stroke-width="1.3"/>
'''
header += logo(11, 15, .88) + '\n'
header += path_text('آل ناصر', 194, 48, 30, '#f4d790') + '\n'
header += path_text('AL NASER', 194, 73, 11, '#e8bc69', script='latin', tracking=140) + '\n'
header += path_text('مدیریت فروش', 195, 99, 12, '#aab9cd', weight=400) + '\n'
write('header.svg', 300, 114, header)
