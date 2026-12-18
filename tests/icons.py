# Disegna l'icona dell'app senza librerie esterne.
# Disegno originale: una "S" frattale al centro di un atomo, con tre ricorsioni in orbita:
# Terra (azzurro), Ardeyn (oro), Ruk (verde).
import math, struct, zlib, pathlib


def mix(a, b, t):
    return [a[i] + (b[i] - a[i]) * t for i in range(3)]


def clamp(v):
    return 0.0 if v < 0 else 1.0 if v > 1 else v


class Canvas:
    # Coordinate da -1 a 1, con y verso il basso.
    def __init__(self, n):
        self.n = n
        self.px = []
        for y in range(n):
            for x in range(n):
                u, v = (x + .5) / n * 2 - 1, (y + .5) / n * 2 - 1
                k = clamp(1 - math.hypot(u, v) / 1.15)
                self.px.append(mix([13, 10, 26], [54, 32, 102], k * k * 1.3 if k < .87 else 1))

    def disc(self, cx, cy, r, color, glow=0.0, alpha=1.0):
        n, half = self.n, self.n / 2
        reach = r + glow
        x0, x1 = max(0, int((cx - reach + 1) * half) - 1), min(n, int((cx + reach + 1) * half) + 2)
        y0, y1 = max(0, int((cy - reach + 1) * half) - 1), min(n, int((cy + reach + 1) * half) + 2)
        for y in range(y0, y1):
            for x in range(x0, x1):
                d = math.hypot((x + .5) / half - 1 - cx, (y + .5) / half - 1 - cy)
                a = clamp((r - d) * half + .5) * alpha
                if glow and d > r:
                    g = clamp(1 - (d - r) / glow)
                    a = max(a, g * g * .5 * alpha)
                if a > 0:
                    i = y * n + x
                    self.px[i] = mix(self.px[i], color, a)

    def neon(self, pts, width, glow):
        """Tratto al neon: pts = [(x, y, colore, intensità)]. Nucleo chiaro e alone colorato."""
        n, half = self.n, self.n / 2
        reach, near = width + glow, {}
        for px, py, color, power in pts:
            for y in range(max(0, int((py - reach + 1) * half)), min(n, int((py + reach + 1) * half) + 2)):
                for x in range(max(0, int((px - reach + 1) * half)), min(n, int((px + reach + 1) * half) + 2)):
                    d = math.hypot((x + .5) / half - 1 - px, (y + .5) / half - 1 - py)
                    i = y * n + x
                    if d < reach and (i not in near or d < near[i][0]):
                        near[i] = (d, color, power)
        for i, (d, color, power) in near.items():
            halo = clamp(1 - max(0, d - width) / glow) ** 2.2 * .75 * power
            light = [c * halo for c in color]
            base = [255 - (255 - b) * (255 - l) / 255 for b, l in zip(self.px[i], light)]  # luce che si somma
            core = clamp((width - d) * half + .5) * power
            hot = mix(color, [255, 255, 255], .65 * clamp(1 - d / width))
            self.px[i] = mix(base, hot, core)

    def save(self, path):
        n = self.n
        rows = bytearray()
        for y in range(n):
            rows.append(0)
            for c in self.px[y * n:(y + 1) * n]:
                rows += bytes(int(v + .5) for v in c)
        chunk = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d))
        path.write_bytes(b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', n, n, 8, 2, 0, 0, 0))
                         + chunk(b'IDAT', zlib.compress(bytes(rows), 9)) + chunk(b'IEND', b''))


def arc(cx, cy, r, a0, a1):
    """Punti (x, y) di un arco, da a0 ad a1 (gradi, y verso il basso)."""
    steps = max(30, int(abs(a1 - a0) * r * 5))
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / steps)),
             cy + r * math.sin(math.radians(a0 + (a1 - a0) * i / steps))) for i in range(steps + 1)]


def letter():
    """La S: due archi, e a ogni estremità curve sempre più piccole che invertono il verso (frattale)."""
    top, bottom, r = (0.0, -.205), (0.0, .205), .205
    spine = arc(*top, r, 325, 90) + arc(*bottom, r, 270, 505)
    pieces = [(spine, lambda t: .046 + .040 * math.sin(math.pi * t), 0.0, 1.0)]
    for center, angle, way, end in ((top, 325, 1, 0.0), (bottom, 505, 1, 1.0)):
        c, a, rad, width = center, angle, r, .046
        for _ in range(2):
            tip = (c[0] + rad * math.cos(math.radians(a)), c[1] + rad * math.sin(math.radians(a)))
            small = rad * .46
            c = (tip[0] + small * math.cos(math.radians(a)), tip[1] + small * math.sin(math.radians(a)))
            a0 = a + 180
            a1 = a0 - way * 215
            pieces.append((arc(*c, small, a0, a1), lambda t, w=width: w * (1 - .45 * t), end, end))
            a, rad, way, width = a1, small, -way, width * .55
    return pieces


def orbit(rotation, a=.78, b=.27, start=0, stop=360, steps=420):
    k = math.radians(rotation)
    for i in range(steps + 1):
        t = math.radians(start + (stop - start) * i / steps)
        x, y = a * math.cos(t), b * math.sin(t)
        yield x * math.cos(k) - y * math.sin(k), x * math.sin(k) + y * math.cos(k)


# Tre ricorsioni (numero dispari): rotazione dell'orbita, posizione sull'orbita, colore.
# Ogni orbita sfuma dal colore del suo mondo a una seconda tinta neon.
WORLDS = ((-30, 180, [50, 170, 255], [170, 90, 255]),   # Terra
          (30, 0, [255, 180, 40], [255, 60, 190]),      # Ardeyn
          (90, 180, [60, 255, 140], [30, 220, 255]))    # Ruk


SIZE = 1.2


def ring(rotation, at, color, other, start, stop):
    """Punti di mezza orbita: la tinta sfuma verso il lato opposto al pianeta, più tenue dietro."""
    out = []
    for i, (x, y) in enumerate(orbit(rotation, start=start, stop=stop, steps=260)):
        t = math.radians(start + (stop - start) * i / 260)
        away = (1 - math.cos(t - math.radians(at))) / 2
        out.append((x, y, mix(color, other, away), .62 + .38 * (math.sin(t) + 1) / 2))
    return out


def render(n):
    c = Canvas(n)
    # Metà posteriore delle orbite: passa dietro la S.
    for rotation, at, color, other in WORLDS:
        c.neon(ring(rotation, at, color, other, 180, 360), .010, .045)
    for x, y in arc(0, -.205, .205, 325, 90) + arc(0, .205, .205, 270, 505):
        c.disc(x * SIZE, y * SIZE, .09 * SIZE, [130, 90, 255], glow=.10, alpha=.05)
    violet, white, teal = [176, 116, 255], [245, 242, 255], [52, 214, 198]
    for pts, width, t0, t1 in letter():
        for i, (x, y) in enumerate(pts):
            t = i / (len(pts) - 1)
            where = t0 + (t1 - t0) * t
            color = mix(violet, white, where * 2) if where < .5 else mix(white, teal, where * 2 - 1)
            c.disc(x * SIZE, y * SIZE, width(t) * SIZE, color)
    # Metà anteriore: passa davanti alla S.
    for rotation, at, color, other in WORLDS:
        c.neon(ring(rotation, at, color, other, 0, 180), .011, .050)
    for rotation, at, color, _ in WORLDS:
        x, y = next(iter(orbit(rotation, start=at, stop=at, steps=1)))
        c.disc(x, y, .080, color, glow=.14)
        c.disc(x, y, .050, mix(color, [255, 255, 255], .45))
        c.disc(x - .022, y - .026, .022, [255, 255, 255], alpha=.9)
    return c


out = pathlib.Path(__file__).resolve().parent.parent / 'app' / 'icons'
for name, size in (('icon-192.png', 192), ('icon-512.png', 512), ('apple-touch-icon.png', 180)):
    render(size).save(out / name)


# ---------- logo animato dello splash screen (SVG incorporato in app/index.html) ----------
def splash_svg():
    hx = lambda c: '#%02x%02x%02x' % tuple(int(v) for v in c)
    out = ['<svg class="logo" viewBox="-100 -100 200 200" aria-hidden="true">', '<defs>',
           '<linearGradient id="gs" x1="0" y1="-55" x2="0" y2="55" gradientUnits="userSpaceOnUse">'
           '<stop offset="0" stop-color="#b074ff"/><stop offset=".5" stop-color="#f5f2ff"/><stop offset="1" stop-color="#34d6c6"/></linearGradient>']
    for i, (_, at, color, other) in enumerate(WORLDS):
        x0, x1 = (78, -78) if at == 0 else (-78, 78)
        out.append('<linearGradient id="go%d" x1="%d" y1="0" x2="%d" y2="0" gradientUnits="userSpaceOnUse">'
                   '<stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (i, x0, x1, hx(color), hx(other)))
    out.append('</defs>')

    def half(i, front):
        d = 'M78 0A78 27 0 0 1 -78 0' if front else 'M-78 0A78 27 0 0 1 78 0'
        fade = '' if front else ' opacity=".6"'
        return ('<g transform="rotate(%d)" fill="none" stroke="url(#go%d)" stroke-linecap="round"%s>'
                '<path d="%s" stroke-width="6" opacity=".22"/><path d="%s" stroke-width="1.8"/></g>') % (WORLDS[i][0], i, fade, d, d)

    def ball(i, front):
        # La pallina percorre tutta l'orbita; la copia davanti e quella dietro si danno il cambio.
        rotation, at, color, _ = WORLDS[i]
        dur = 2.4 + i * .5
        begin = '%.2fs' % (-dur * at / 360)
        return ('<g transform="rotate(%d)"><g class="ball">'
                '<circle r="11" fill="%s" opacity=".28"/><circle r="6.6" fill="%s"/><circle cx="-1.8" cy="-2.1" r="1.9" fill="#fff"/>'
                '<animateMotion dur="%.1fs" begin="%s" repeatCount="indefinite" path="M78 0A78 27 0 1 1 -78 0A78 27 0 1 1 78 0"/>'
                '<animate attributeName="opacity" values="%s" keyTimes="0;.5" calcMode="discrete" dur="%.1fs" begin="%s" repeatCount="indefinite"/>'
                '</g></g>') % (rotation, hx(color), hx(mix(color, [255, 255, 255], .3)), dur, begin,
                               '1;0' if front else '0;1', dur, begin)

    for i in range(3):
        out += [half(i, False), ball(i, False)]
    out.append('<g fill="url(#gs)">')
    for pts, width, _, _ in letter():
        left, right = [], []
        for k, (x, y) in enumerate(pts):
            (ax, ay), (bx, by) = pts[max(0, k - 1)], pts[min(len(pts) - 1, k + 1)]
            length = math.hypot(bx - ax, by - ay) or 1
            nx, ny, w = -(by - ay) / length, (bx - ax) / length, width(k / (len(pts) - 1))
            left.append(((x + nx * w) * SIZE * 100, (y + ny * w) * SIZE * 100))
            right.append(((x - nx * w) * SIZE * 100, (y - ny * w) * SIZE * 100))
        step = lambda side: side[::4] + [side[-1]]
        out.append('<path d="M%sZ"/>' % 'L'.join('%.1f %.1f' % p for p in step(left) + step(right)[::-1]))
        for k in (0, len(pts) - 1):
            x, y = pts[k]
            out.append('<circle cx="%.1f" cy="%.1f" r="%.1f"/>' % (x * SIZE * 100, y * SIZE * 100, width(k / (len(pts) - 1)) * SIZE * 100))
    out.append('</g>')
    for i in range(3):
        out += [half(i, True), ball(i, True)]
    return ''.join(out) + '</svg>'


page = out.parent / 'index.html'
head, rest = page.read_text().split('<!--logo-->')
page.write_text(head + '<!--logo-->' + splash_svg() + '<!--/logo-->' + rest.split('<!--/logo-->')[1])
