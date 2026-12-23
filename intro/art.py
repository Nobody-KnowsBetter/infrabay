# Draws the InfraBay technical-drawing illustrations (660 x 440) into ../site/art/.
import math, os, random
OUT = os.path.join(os.path.dirname(__file__), '..', 'site', 'art')
os.makedirs(OUT, exist_ok=True)

L = '#ecebe6'; B = '#2a2d33'; B2 = '#3a3e46'; B3 = '#4b5059'; A = '#ff5b1a'; D = '#121315'
WH = '#e6e4de'; GL = '#2b3a45'; LEAF = '#6f8f5a'; BRICK = '#b5532f'; WOOD = '#c9a27a'; GREY = '#8d8a83'
GY = 352  # ground line

def a(**k):
    return ' '.join(f'{x.replace("_", "-")}="{v}"' for x, v in k.items() if v is not None)
def r(x, y, w, h, f=B, s=L, rx=0, sw=None, op=None): return f'<rect {a(x=x, y=y, width=w, height=h, rx=rx or None, fill=f, stroke=s, stroke_width=sw, opacity=op)}/>'
def l(x1, y1, x2, y2, s=L, sw=None, op=None, dash=None): return f'<line {a(x1=x1, y1=y1, x2=x2, y2=y2, stroke=s, stroke_width=sw, opacity=op, stroke_dasharray=dash)}/>'
def c(cx, cy, rr, f=B, s=L, sw=None, op=None): return f'<circle {a(cx=cx, cy=cy, r=rr, fill=f, stroke=s, stroke_width=sw, opacity=op)}/>'
def e(cx, cy, rx, ry, f=B, s=L, sw=None, op=None, rot=None):
    return f'<ellipse {a(cx=cx, cy=cy, rx=rx, ry=ry, fill=f, stroke=s, stroke_width=sw, opacity=op, transform=f"rotate({rot} {cx} {cy})" if rot else None)}/>'
def p(d, f=B, s=L, sw=None, op=None): return f'<path {a(d=d, fill=f, stroke=s, stroke_width=sw, opacity=op)}/>'
def t(x, y, s, size=15, f=A, anchor='middle', w=600, op=None):
    return f'<text {a(x=x, y=y, fill=f, stroke="none", font_size=size, font_weight=w, text_anchor=anchor, opacity=op)} font-family="Inter Tight,system-ui,sans-serif">{s}</text>'
def shadow(cx, w, y=GY + 2): return e(cx, y, w / 2, 9, '#000', 'none', op=.35)
def ground(): return l(60, GY, 600, GY, op=.22, sw=2)
def dimh(x1, x2, y, s):
    return (l(x1, y, x2, y, A, 1.6) + l(x1, y - 7, x1, y + 7, A, 1.6) + l(x2, y - 7, x2, y + 7, A, 1.6) +
            r((x1 + x2) / 2 - len(s) * 4.6 - 8, y - 12, len(s) * 9.2 + 16, 24, '#16181b', 'none') + t((x1 + x2) / 2, y + 5, s, 14))
def dimv(x, y1, y2, s):
    my = (y1 + y2) / 2
    return (l(x, y1, x, y2, A, 1.6) + l(x - 7, y1, x + 7, y1, A, 1.6) + l(x - 7, y2, x + 7, y2, A, 1.6) +
            f'<g transform="rotate(-90 {x} {my})">' + r(x - len(s) * 4.6 - 8, my - 12, len(s) * 9.2 + 16, 24, '#16181b', 'none') + t(x, my + 5, s, 14) + '</g>')
def leaf(x, y, ang, ln=60, wd=18, f=LEAF):
    return e(x + math.cos(math.radians(ang)) * ln / 2, y + math.sin(math.radians(ang)) * ln / 2, ln / 2, wd / 2, f, L, 2, rot=ang)
def drop(cx, cy, s, f=A):
    return p(f'M{cx} {cy - s} C{cx + s * .6} {cy - s * .2} {cx + s * .72} {cy + s * .55} {cx} {cy + s * .72} C{cx - s * .72} {cy + s * .55} {cx - s * .6} {cy - s * .2} {cx} {cy - s}Z', f, 'none')
def wheel(cx, rr=30, cy=None):
    cy = cy if cy is not None else GY - rr
    return c(cx, cy, rr, D, L) + c(cx, cy, rr * .45, B3, L, 2.5) + c(cx, cy, 3, L, 'none')
def flame(x, y):
    return c(x, y - 14, 26, A, 'none', op=.16) + p(f'M{x} {y} C{x - 11} {y - 12} {x - 2} {y - 26} {x} {y - 34} C{x + 2} {y - 26} {x + 11} {y - 12} {x} {y}Z', A, 'none')
def diya(x, y=GY - 4):
    return p(f'M{x - 36} {y - 14} Q{x} {y + 18} {x + 36} {y - 14}Z', BRICK) + flame(x + 22, y - 14)

def svg(body):
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 660 440" width="660" height="440"><defs>'
            '<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e2024"/><stop offset="1" stop-color="#121315"/></linearGradient>'
            '<pattern id="g" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" fill="none" stroke="#fff" stroke-opacity=".045"/></pattern>'
            '<pattern id="G" width="110" height="110" patternUnits="userSpaceOnUse"><path d="M110 0H0V110" fill="none" stroke="#fff" stroke-opacity=".08"/></pattern></defs>'
            '<rect width="660" height="440" fill="url(#bg)"/><rect width="660" height="440" fill="url(#g)"/><rect width="660" height="440" fill="url(#G)"/>'
            f'<g fill="none" stroke="{L}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">{body}</g></svg>')

ART = {}
def art(f): ART[f.__name__] = f; return f

# ---------- trades ----------
@art
def helper():
    return (ground() + shadow(320, 300) + l(262, 290, 136, 252, sw=5) + r(108, 244, 34, 14, B3, rx=7) +
            p('M225 205 L455 205 L425 290 L262 290 Z', B2) + p('M240 205 Q335 140 440 205 Z', '#c9a46a', L, 2.5) +
            l(214, 205, 466, 205, sw=6) + l(262, 290, 455, 318) + l(292, 291, 282, GY) + l(270, GY, 300, GY) +
            l(372, 182, 468, 66, sw=6) + l(452, 56, 488, 80, sw=6) + p('M356 196 L384 168 L398 190 Z', '#9a978f') +
            wheel(455, 34, 318) +
            p('M520 350 C520 300 600 300 600 350 Z', A) + l(506, 350, 614, 350, sw=6))

@art
def barbender():
    s = ground() + shadow(330, 220)
    for x in (270, 330, 390): s += l(x, 70, x, GY, '#9a978f', 7)
    for y in range(92, 340, 34): s += r(255, y, 150, 12, 'none', A, rx=5, sw=3) + l(258, y, 248, y - 10, A, 3)
    s += (p('M440 334 L506 334 L540 296', 'none', '#9a978f', 7) + l(560, 140, 492, 300, sw=6) +
          p('M486 300 l-12 18 M498 304 l6 20', 'none', L, 5) + r(548, 120, 30, 30, B3, rx=6))
    return s + dimh(255, 405, 46, '230 × 230 mm')

@art
def ceiling():
    s = r(110, 58, 440, 24, B3) + r(110, 82, 22, 270, B2) + r(528, 82, 22, 270, B2)
    for x in (210, 290, 370, 450): s += l(x, 82, x, 118, sw=2, op=.6)
    s += r(180, 118, 300, 12, WH, GREY, sw=2) + r(132, 150, 48, 14, WH, GREY, sw=2) + r(480, 150, 48, 14, WH, GREY, sw=2)
    s += l(180, 118, 180, 164, GREY, 2) + l(480, 118, 480, 164, GREY, 2)
    s += p('M168 148 L180 126 L250 126 Z', A, 'none', op=.22) + p('M492 148 L480 126 L410 126 Z', A, 'none', op=.22)
    s += l(166, 147, 178, 147, A, 5) + l(482, 147, 494, 147, A, 5)
    for x in (156, 504): s += p(f'M{x - 10} 164 L{x + 10} 164 L{x + 44} 330 L{x - 44} 330 Z', L, 'none', op=.06) + r(x - 9, 164, 18, 5, A, 'none')
    return s + ground() + dimv(590, 82, 150, '300 mm')

@art
def waterproof():
    s = drop(260, 96, 26) + drop(370, 70, 20) + drop(450, 130, 24)
    s += p('M300 196 q-14 -16 -28 -4 M300 196 q14 -16 28 -4', 'none', A, 2.5)
    for i in range(7): s += r(120 + i * 60, 200, 58, 14, '#585c63', GREY, sw=1.5)
    s += r(120, 214, 420, 22, B2) + r(120, 236, 420, 12, A, 'none') + r(120, 248, 420, 44, B3)
    s += t(330, 340, 'Tile · screed · membrane · slab', 15, L, op=.65)
    return s

@art
def stone():
    s = shadow(350, 320) + ground() + p('M210 90 L450 60 L470 340 L230 352 Z', '#dcd9d2') + p('M450 60 L468 68 L488 344 L470 340 Z', B3)
    for d in ('M220 150 C280 170 300 120 360 150 S430 140 455 120', 'M226 240 C300 220 340 270 400 240 S450 250 462 236', 'M300 100 C320 160 280 200 320 260 S360 320 340 346'):
        s += p(d, 'none', '#8f8b84', 2)
    s += p('M300 196 Q345 140 390 186', 'none', A, 6) + c(300, 204, 18, D, A, 3) + c(390, 194, 18, D, A, 3)
    return s + dimv(512, 66, 344, '20 mm slab')

@art
def glazier():
    s = shadow(330, 340) + ground() + r(160, 70, 340, 270, B3, rx=4)
    s += r(180, 90, 160, 230, GL, L, sw=6) + r(320, 90, 160, 230, GL, L, sw=6)
    s += l(205, 150, 265, 100, '#fff', 3, .45) + l(210, 190, 300, 112, '#fff', 3, .3) + l(345, 170, 420, 104, '#fff', 3, .35)
    s += r(326, 186, 8, 40, A, 'none', rx=3)
    return s + dimh(160, 500, 384, '1500 mm')

@art
def actech():
    s = l(110, 96, 110, GY, op=.25, sw=2) + r(140, 120, 380, 110, '#dcdad3', L, rx=26) + r(170, 198, 320, 12, '#9a978f', 'none', rx=6)
    s += l(176, 150, 300, 150, '#9a978f', 2) + c(474, 156, 6, A, 'none')
    for x in (210, 300, 390):
        s += p(f'M{x} 246 C{x + 16} 272 {x - 16} 300 {x} 330', 'none', A, 3, op=.85)
    s += p('M520 182 H566 V352', 'none', '#d98a5b', 7) + p('M520 200 H552 V352', 'none', '#d98a5b', 5)
    return s

@art
def solar():
    P0, P1, P2, P3 = (150, 250), (410, 150), (520, 230), (260, 330)
    lerp = lambda u, v, k: (u[0] + (v[0] - u[0]) * k, u[1] + (v[1] - u[1]) * k)
    s = shadow(340, 340) + ground() + c(540, 90, 30, A, 'none')
    for k in range(8):
        ang = k * 45; s += l(540 + 42 * math.cos(math.radians(ang)), 90 + 42 * math.sin(math.radians(ang)), 540 + 58 * math.cos(math.radians(ang)), 90 + 58 * math.sin(math.radians(ang)), A, 3)
    s += l(260, 330, 260, GY) + l(520, 230, 520, GY) + l(330, 300, 420, GY, op=.7)
    s += p(f'M{P0[0]} {P0[1]} L{P1[0]} {P1[1]} L{P2[0]} {P2[1]} L{P3[0]} {P3[1]} Z', '#22303f')
    for i in range(1, 6):
        a1, a2 = lerp(P0, P1, i / 6), lerp(P3, P2, i / 6); s += l(*a1, *a2, sw=1.5, op=.4)
    for j in range(1, 3):
        a1, a2 = lerp(P0, P3, j / 3), lerp(P1, P2, j / 3); s += l(*a1, *a2, sw=1.5, op=.4)
    return s

@art
def gardener():
    s = shadow(330, 200) + ground() + p('M262 262 L398 262 L380 350 L280 350 Z', '#c4552a') + r(250, 248, 160, 18, '#d9663a', L, rx=4)
    s += l(330, 248, 330, 150, LEAF, 4)
    for x, y, ang, ln in ((330, 214, -150, 70), (330, 200, -30, 74), (330, 176, -140, 60), (330, 164, -40, 62), (330, 150, -90, 54)):
        s += leaf(x, y, ang, ln)
    s += r(452, 300, 62, 16, B3, rx=8) + p('M512 300 L590 292 L600 308 L590 324 L512 316 Z', '#c9c6be')
    return s

# ---------- experts ----------
@art
def surveyor():
    s = shadow(330, 220) + ground() + l(330, 190, 250, GY) + l(330, 190, 330, GY, op=.5) + l(330, 190, 410, GY) + r(300, 180, 60, 12, B3)
    s += r(305, 108, 50, 72, B2, rx=6) + p('M312 108 v-16 h36 v16', 'none') + r(288, 118, 84, 26, B3, rx=12) + c(372, 131, 10, GL) + r(315, 150, 30, 18, A, 'none', rx=3)
    s += l(382, 131, 520, 150, A, 2, dash='8 8') + r(520, 90, 18, 262, '#dcdad3', 'none')
    for y in range(96, 350, 32): s += r(520, y, 18, 14, A, 'none')
    return s

@art
def soil():
    s = r(80, 180, 500, 52, '#5b4a3a', 'none') + r(80, 232, 500, 60, '#4a3d31', 'none') + r(80, 292, 500, 60, '#3a332c', 'none')
    s += p('M80 232 C200 224 300 240 580 230', 'none', L, 1.5, .35) + p('M80 292 C220 300 360 284 580 294', 'none', L, 1.5, .35) + l(80, 180, 580, 180)
    s += r(232, 180, 26, 172, D) + l(245, 60, 190, 180) + l(245, 60, 300, 180) + c(245, 60, 8, A, 'none') + l(245, 68, 245, 110, sw=2) + r(235, 110, 20, 30, A, 'none', rx=3)
    for i, col in enumerate(('#6b5644', '#5a4838', '#4a3d31')):
        s += r(380, 92 + i * 28, 150, 20, col, L, rx=10, sw=2)
    return s + t(455, 160, 'Core samples', 14, L, op=.6)

@art
def borewell():
    s = shadow(300, 420) + ground() + r(110, 284, 370, 24, B3) + r(400, 214, 84, 70, A, L, rx=8) + p('M412 226 h40 v26 h-40 Z', GL)
    s += r(250, 40, 34, 244, 'none')
    for y in range(40, 284, 30): s += l(250, y, 284, y + 30, sw=2) + l(284, y, 250, y + 30, sw=2, op=.6)
    s += c(267, 40, 9, A, 'none') + l(267, 48, 267, GY, '#9a978f', 5) + l(267, GY, 267, 430, '#9a978f', 5, dash='10 10')
    for dx, dy, sz in ((-40, 340, 9), (40, 338, 8), (-60, 322, 6), (58, 326, 6)): s += drop(267 + dx, dy, sz, '#5aa0d0')
    return s + wheel(170) + wheel(240) + wheel(440)

@art
def approval():
    s = shadow(330, 320) + r(180, 66, 300, 286, '#e8e6e1', L, sw=2)
    s += r(210, 96, 240, 150, 'none', '#6b6964', sw=2) + l(330, 96, 330, 246, '#6b6964', 2) + l(210, 170, 330, 170, '#6b6964', 2) + l(390, 170, 450, 170, '#6b6964', 2) + l(390, 170, 390, 246, '#6b6964', 2)
    s += r(320, 272, 140, 60, 'none', '#6b6964', sw=2) + l(320, 292, 460, 292, '#6b6964', 1.5)
    s += c(410, 236, 46, 'none', A, 4) + c(410, 236, 36, 'none', A, 2) + p('M390 236 l14 14 l24 -28', 'none', A, 5)
    s += p('M512 338 L590 170 L606 178 L528 346 Z', B3) + p('M512 338 L528 346 L510 360 Z', A, 'none')
    return s

@art
def vastu():
    s = r(190, 60, 280, 280, 'none', L)
    for k in (1, 2):
        s += l(190 + k * 280 / 3, 60, 190 + k * 280 / 3, 340, sw=1.5, op=.6) + l(190, 60 + k * 280 / 3, 470, 60 + k * 280 / 3, sw=1.5, op=.6)
    s += r(190 + 280 / 3, 60 + 280 / 3, 280 / 3, 280 / 3, A, 'none', op=.85)
    s += t(330, 48, 'N', 18) + t(330, 372, 'S', 18, L, op=.7) + t(488, 206, 'E', 18, L, op=.7) + t(172, 206, 'W', 18, L, op=.7)
    s += c(568, 110, 40, 'none', L, 2) + p('M568 72 L578 110 L558 110 Z', A, 'none') + p('M568 148 L578 110 L558 110 Z', L, 'none')
    return s

@art
def bhoomi():
    s = shadow(330, 280) + ground()
    for x in (220, 312, 404): s += r(x, 326, 88, 26, BRICK, D, sw=2)
    for x in (266, 358): s += r(x, 300, 88, 26, BRICK, D, sw=2)
    s += p('M292 300 C246 290 246 206 300 194 L360 194 C414 206 414 290 368 300 Z', '#c98a2a') + p('M268 246 Q330 264 392 246', 'none', '#e23b2e', 3)
    s += r(306, 176, 48, 20, '#c98a2a', rx=4) + e(330, 176, 32, 7, '#b07a22')
    for ang in (-160, -125, -55, -20): s += leaf(330, 172, ang, 66, 16)
    s += e(330, 140, 26, 30, '#7a5a3a') + l(322, 112, 316, 100, sw=2) + l(334, 111, 338, 99, sw=2)
    return s + diya(530)

@art
def griha():
    s = ground() + r(220, 60, 220, 292, B2) + r(246, 92, 168, 260, D) + r(200, 340, 260, 12, B3)
    s += p('M214 74 Q330 118 446 74', 'none', '#e8a33a', 2.5)
    for i in range(9):
        k = (i + .5) / 9; x = 214 + 232 * k; y = 74 + 4 * 44 * k * (1 - k) * 1.0
        s += c(x, y, 9, '#f08a24' if i % 2 else A, 'none') + p(f'M{x - 5} {y + 8} L{x} {y + 30} L{x + 5} {y + 8} Z', LEAF, 'none')
    s += e(330, 396, 70, 22, 'none', A, 2.5) + e(330, 396, 44, 13, 'none', '#f08a24', 2.5) + c(330, 396, 6, A, 'none')
    s += p('M150 350 C126 344 126 300 152 294 L176 294 C202 300 202 344 178 350 Z', '#c98a2a') + e(164, 288, 18, 20, '#7a5a3a')
    return s + diya(520)

# ---------- materials ----------
@art
def aac():
    s = shadow(330, 400) + ground()
    rows = ((GY - 50, 105), (GY - 100, 180), (GY - 150, 105))
    for y, x0 in rows:
        for i in range(3 if x0 == 105 else 2): s += r(x0 + i * 152, y, 150, 50, '#cfccc4', GREY, sw=2)
    s += p(f'M105 {GY - 150} L125 {GY - 166} L581 {GY - 166} L561 {GY - 150} Z', '#e4e1da', GREY, 2)
    for _ in range(40):
        random.seed(_); s += c(random.randint(115, 550), random.randint(GY - 145, GY - 5), 1.6, GREY, 'none', op=.6)
    return s + dimh(105, 255, 372, '600 mm') + dimv(600, GY - 50, GY, '200')

@art
def bindwire():
    s = shadow(330, 260)
    for k in range(9): s += e(330, 230, 120 - k * 7, 78 - k * 4.5, 'none', '#b9b6ae', 2)
    s += e(330, 230, 56, 34, D, '#b9b6ae', 2) + p('M330 152 c10 -26 34 -26 44 -2 c6 14 -6 22 -14 14', 'none', '#b9b6ae', 3)
    return s + t(330, 360, '18 gauge · 25 kg coil', 15, L, op=.65)

@art
def mcb():
    s = r(130, 214, 400, 14, B3)
    for i in range(5):
        x = 145 + i * 75; s += r(x, 140, 66, 160, '#dcdad3', GREY, rx=6, sw=2) + r(x + 21, 190, 24, 42, A if i == 0 else B, 'none', rx=4) + t(x + 33, 170, 'C32' if i < 2 else 'C16', 13, D) + l(x + 12, 270, x + 54, 270, GREY, 2)
    return s + t(330, 350, 'Distribution board modules', 15, L, op=.6)

@art
def mswitch():
    s = shadow(330, 340) + r(160, 100, 340, 220, '#e6e4de', L, rx=24) + r(186, 126, 288, 168, '#d4d1ca', 'none', rx=12)
    for i in range(4):
        x = 198 + i * 68; s += r(x, 140, 60, 140, '#f3f1ec', GREY, rx=8, sw=2) + c(x + 30, 160, 4, A if i == 1 else '#b9b6ae', 'none')
    return s

@art
def tank():
    s = shadow(330, 240) + r(230, 126, 200, 226, B2, rx=34)
    for y in (176, 216, 256, 296): s += l(236, y, 424, y, op=.45, sw=2)
    s += e(330, 126, 100, 18, B3) + e(330, 116, 38, 10, A, 'none') + p('M430 160 H490 V100', 'none', '#9a978f', 6)
    return s + ground() + t(330, 246, '1,000 L', 24, L, op=.8)

@art
def swr():
    s = shadow(330, 380) + ground() + r(130, 200, 300, 62, '#8e9196') + r(424, 188, 80, 86, '#8e9196', rx=4) + e(130, 231, 14, 31, '#6f7277')
    s += e(130, 231, 8, 24, D, 'none') + l(150, 214, 410, 214, '#fff', 2, .35)
    return s + dimv(560, 188, 274, '110 mm') + dimh(130, 504, 300, '3 m')

@art
def wc():
    s = shadow(330, 260) + ground() + r(384, 118, 70, 116, '#e6e4de', GREY, rx=10, sw=2) + c(419, 108, 9, A, 'none')
    s += p('M210 232 L452 232 L452 250 C452 300 410 322 368 322 L350 352 L280 352 L298 320 C246 314 210 282 210 250 Z', '#e6e4de', GREY, 2)
    return s + l(204, 228, 458, 228, '#cfccc4', 8)

def bag(label, band):
    return (shadow(330, 260) + ground() + p('M230 112 L430 112 L446 350 L214 350 Z', '#e6e4de', GREY, 2) +
            p('M230 112 l20 -12 l20 12 l20 -12 l20 12 l20 -12 l20 12 l20 -12 l20 12 l20 -12 l20 12', 'none', GREY, 2) +
            r(222, 200, 216, 70, band, 'none') + t(330, 246, label, 28, D, w=800))
@art
def putty(): return bag('40 kg', A)
@art
def tileadh():
    return bag('20 kg', '#9a978f') + r(440, 270, 72, 18, B3, rx=9) + p('M400 296 L560 296 L560 316 L552 330 L544 316 L536 330 L528 316 L520 330 L512 316 L504 330 L496 316 L488 330 L480 316 L472 330 L464 316 L456 330 L448 316 L440 330 L432 316 L424 330 L416 316 L408 330 L400 316 Z', '#c9c6be') + l(476, 288, 476, 296, sw=5)

@art
def wproof():
    s = shadow(330, 240) + ground() + p('M240 150 L420 150 L402 350 L258 350 Z', '#dcdad3', GREY, 2) + r(232, 138, 196, 18, B3, rx=6)
    s += p('M240 150 Q330 40 420 150', 'none', L, 3) + r(256, 206, 148, 86, A, 'none') + drop(330, 236, 22, D)
    return s

@art
def granite():
    s = shadow(340, 340) + ground() + p('M160 120 L470 90 L500 320 L190 350 Z', '#2c2e33') + p('M470 90 L486 98 L516 326 L500 320 Z', B3)
    random.seed(7)
    for _ in range(260):
        u, v = random.random(), random.random()
        x = 160 + (470 - 160) * u + (190 - 160) * v + (500 - 470 - 30) * u * v; y = 120 - 30 * u + 230 * v
        s += c(round(x, 1), round(y, 1), round(random.uniform(1, 3.2), 1), random.choice(('#8d8a83', '#c9c6be', '#5a5d63', '#a0522d')), 'none')
    return s + l(160, 120, 470, 90, '#fff', 3, .55)

@art
def gypsum():
    s = shadow(340, 360) + ground()
    for k in range(5):
        dy = -k * 16; s += p(f'M150 {300 + dy} L430 {260 + dy} L530 {300 + dy} L250 {340 + dy} Z', '#e6e4de' if k % 2 == 0 else '#d4d1ca', GREY, 2)
    return s + dimv(560, 236, 252, '12.5')

@art
def door():
    s = shadow(330, 220) + ground() + r(240, 50, 180, 302, B3) + r(254, 62, 152, 290, WOOD)
    for x in (280, 310, 340, 370): s += l(x, 70, x, 344, '#b08a62', 1.5)
    s += r(380, 196, 8, 44, '#d9a44a', 'none', rx=3)
    return s + dimv(456, 62, 352, '7 ft') + dimh(254, 406, 30, '3 ft')

@art
def upvc():
    s = shadow(330, 360) + ground() + r(160, 80, 340, 250, '#efede8', GREY, rx=4, sw=2)
    s += r(180, 98, 156, 214, GL, '#efede8', sw=10) + r(324, 98, 156, 214, GL, '#efede8', sw=10)
    s += l(200, 160, 260, 112, '#fff', 3, .4) + l(345, 180, 420, 116, '#fff', 3, .3) + r(328, 182, 8, 40, A, 'none', rx=3)
    return s + dimh(160, 500, 382, 'Made to size')

@art
def plywood():
    s = shadow(340, 380) + ground() + p('M140 220 L430 170 L530 220 L240 270 Z', WOOD)
    for k in range(7):
        y = 220 + k * 6; col = '#e0c49c' if k % 2 == 0 else '#a67c52'
        s += p(f'M140 {y} L240 {y + 50} L240 {y + 56} L140 {y + 6} Z', col, 'none') + p(f'M240 {y + 50} L530 {y} L530 {y + 6} L240 {y + 56} Z', col, 'none')
    s += p('M140 220 L240 270 L240 312 L140 262 Z', 'none', L, 2) + p('M240 270 L530 220 L530 262 L240 312 Z', 'none', L, 2)
    return s + dimv(566, 220, 262, '18 mm')

# ---------- machines ----------
@art
def halfmixer():
    s = shadow(340, 340) + ground() + l(250, 330, 320, 220) + l(430, 330, 360, 220) + l(250, 330, 430, 330)
    s += p('M260 150 L330 112 L420 168 L420 236 L340 276 L280 248 Z', A) + e(296, 130, 44, 24, D, L, rot=-28)
    s += r(400, 262, 76, 50, B2, rx=6) + c(372, 196, 26, 'none', L, 3)
    return s + wheel(250, 24) + wheel(430, 24)

@art
def vibrator():
    s = shadow(220, 160) + ground() + r(150, 250, 130, 84, B2, rx=10) + r(176, 232, 40, 18, B3, rx=4) + r(198, 270, 60, 30, A, 'none', rx=4)
    s += p('M280 290 C370 290 340 186 432 186 S520 262 548 296', 'none', D, 14) + p('M280 290 C370 290 340 186 432 186 S520 262 548 296', 'none', L, 3, .5)
    s += p('M540 288 L590 322 L580 336 L530 302 Z', A, 'none')
    for k in (0, 1, 2): s += p(f'M{596 + k * 10} {300 + k * 4} q8 12 0 24', 'none', A, 2.5, .8)
    return s + wheel(170, 16) + wheel(262, 16)

@art
def compactor():
    s = shadow(320, 300) + ground() + p('M200 322 L440 322 L452 344 L188 344 Z', B3) + r(240, 246, 150, 76, A, L, rx=10)
    s += r(262, 222, 60, 24, B2, rx=4) + p('M390 262 L520 150 M374 262 L504 150 M504 150 L536 150', 'none', L, 5)
    for k in (0, 1, 2): s += p(f'M{240 + k * 70} 360 q12 8 24 0', 'none', A, 2.5, .8)
    return s

@art
def genset():
    s = shadow(330, 400) + ground() + r(140, 330, 380, 18, B3) + r(150, 150, 360, 180, B2, rx=10) + r(462, 118, 16, 32, B3)
    for y in range(176, 306, 16): s += l(300, y, 480, y, op=.45, sw=2)
    s += r(176, 180, 90, 66, D, L, sw=2) + r(190, 194, 62, 22, A, 'none', rx=3) + c(200, 232, 5, L, 'none') + c(220, 232, 5, L, 'none')
    return s + t(220, 300, '15 kVA', 20, L, op=.8)

# ---------- transport ----------
def cab(x, w=90, h=104, f=A):
    return p(f'M{x} {GY - 26} L{x} {GY - 26 - h} L{x + w * .62} {GY - 26 - h} L{x + w} {GY - 26 - h * .45} L{x + w} {GY - 26} Z', f) + p(f'M{x + 10} {GY - 16 - h} L{x + w * .58} {GY - 16 - h} L{x + w * .86} {GY - 26 - h * .5} L{x + 10} {GY - 26 - h * .5} Z', GL)
@art
def minitruck():
    s = shadow(340, 400) + ground() + r(170, GY - 40, 330, 16, B3) + r(170, GY - 108, 250, 68, B2) + cab(420, 100)
    for row in range(3):
        for i in range(5 - row): s += r(184 + i * 44 + row * 22, GY - 128 - row * 20, 42, 20, BRICK, D, sw=1.5)
    return s + wheel(230, 28) + wheel(456, 28)

@art
def pickup():
    s = shadow(340, 420) + ground() + r(140, GY - 40, 380, 16, B3) + r(140, GY - 96, 220, 56, B2) + cab(360, 160, 110)
    s += l(440, GY - 132, 440, GY - 30, D, 3) + r(170, GY - 160, 70, 64, WOOD, L, sw=2) + r(250, GY - 138, 90, 42, WH, GREY, sw=2)
    return s + wheel(210, 30) + wheel(470, 30)

@art
def tractor():
    s = shadow(340, 520) + ground() + r(90, 226, 250, 74, B2) + p('M100 226 Q215 160 330 226 Z', '#c9a46a', L, 2.5) + l(340, 290, 420, 300, sw=5)
    s += r(470, 238, 120, 54, A, L, rx=6) + r(420, 160, 100, 10, B3) + l(430, 170, 430, 270) + l(510, 170, 510, 240) + r(570, 212, 10, 26, B3)
    return s + wheel(215, 30) + wheel(480, 52) + wheel(584, 26)

@art
def flatbed():
    s = shadow(340, 540) + ground() + r(70, GY - 66, 450, 18, B3) + cab(520, 90, 112)
    for k in range(7): s += l(80, GY - 72 - k * 4, 510, GY - 72 - k * 4, '#8d8a83', 3)
    for x in (160, 300, 440): s += l(x, GY - 100, x, GY - 66, A, 4)
    return s + wheel(130, 28) + wheel(196, 28) + wheel(560, 28)

@art
def tanker():
    s = shadow(340, 480) + ground() + r(110, GY - 44, 400, 16, B3) + r(120, GY - 150, 300, 104, '#dcdad3', GREY, rx=52, sw=2)
    s += r(214, GY - 116, 112, 34, A, 'none', rx=4) + t(270, GY - 93, '5,000 L', 16, D, w=800) + cab(430, 100)
    return s + wheel(190, 28) + wheel(260, 28) + wheel(470, 28)

@art
def debris():
    s = shadow(340, 460) + ground() + r(120, GY - 42, 380, 16, B3) + p('M130 230 L380 170 L400 300 L150 310 Z', B2) + cab(400, 100)
    for pts in ('M100 250 l30 -14 l14 20 l-26 12 Z', 'M80 290 l26 -6 l6 22 l-28 4 Z', 'M120 318 l22 -10 l12 16 l-22 10 Z', 'M200 214 l34 -12 l12 18 l-30 14 Z', 'M262 200 l30 -8 l8 18 l-30 10 Z'):
        s += p(pts, '#6b6964', L, 2)
    return s + wheel(200, 28) + wheel(452, 28)

for name, f in ART.items():
    with open(os.path.join(OUT, name + '.svg'), 'w') as fh: fh.write(svg(f()))
print(len(ART), 'drawings:', ' '.join(ART))
