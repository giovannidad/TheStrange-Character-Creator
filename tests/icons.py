# Disegna le icone dell'app (spirale frattale originale) senza librerie esterne.
import math, struct, zlib, pathlib
def png(path, n):
    rows = bytearray()
    for y in range(n):
        rows.append(0)
        for x in range(n):
            u, v = (x + .5) / n * 2 - 1, (y + .5) / n * 2 - 1
            r, a = math.hypot(u, v), math.atan2(v, u)
            col = [20, 17, 31]
            arm = (a * 3 / (2 * math.pi) - math.log(r + 1e-6) * 1.6) % 1
            if .09 < r < .68 and arm < .42:
                k = (r - .09) / .59
                col = [int(143 + (53 - 143) * k), int(107 + (208 - 107) * k), int(255 + (192 - 255) * k)]
            if r <= .11: col = [236, 233, 245]
            rows += bytes(col)
    chunk = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d))
    path.write_bytes(b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', n, n, 8, 2, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(bytes(rows), 9)) + chunk(b'IEND', b''))
out = pathlib.Path(__file__).resolve().parent.parent / 'app' / 'icons'
for name, n in (('icon-192.png', 192), ('icon-512.png', 512), ('apple-touch-icon.png', 180)):
    png(out / name, n)
