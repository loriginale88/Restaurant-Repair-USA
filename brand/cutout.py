import sys
from PIL import Image
from collections import deque
src, box, out = sys.argv[1], tuple(map(int, sys.argv[2].split(','))), sys.argv[3]
wipe = sys.argv[4] if len(sys.argv) > 4 else ''
im = Image.open(src).convert('RGB')
px = im.load()
# optional wipe rectangles "x0:y0:x1:y1;..." in original coords -> white
for r in filter(None, wipe.split(';')):
    x0, y0, x1, y1 = map(int, r.split(':'))
    for y in range(y0, y1):
        for x in range(x0, x1):
            px[x, y] = (255, 255, 255)
im = im.crop(box)
w, h = im.size
p = im.load()
BG = 228  # min channel above this and connected to the border = background
bg = [[False] * w for _ in range(h)]
q = deque()
for x in range(w):
    for y in (0, h - 1):
        q.append((x, y))
for y in range(h):
    for x in (0, w - 1):
        q.append((x, y))
while q:
    x, y = q.popleft()
    if x < 0 or y < 0 or x >= w or y >= h or bg[y][x]:
        continue
    if min(p[x, y]) <= BG:
        continue
    bg[y][x] = True
    q.extend(((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))
outim = Image.new('RGBA', (w, h))
o = outim.load()
for y in range(h):
    for x in range(w):
        r, g, b = p[x, y]
        if bg[y][x]:
            o[x, y] = (255, 255, 255, 0)
            continue
        # edge pixels next to the background: alpha from distance to white, colour un-mixed from white
        edge = any(0 <= x + dx < w and 0 <= y + dy < h and bg[y + dy][x + dx] for dx, dy in ((1,0),(-1,0),(0,1),(0,-1),(1,1),(-1,-1),(1,-1),(-1,1)))
        if edge:
            m = min(r, g, b)
            a = max(0.0, min(1.0, (255 - m) / (255 - 140)))
            if a <= 0.02:
                o[x, y] = (255, 255, 255, 0); continue
            un = lambda c: max(0, min(255, round((c - 255 * (1 - a)) / a)))
            o[x, y] = (un(r), un(g), un(b), round(a * 255))
        else:
            o[x, y] = (r, g, b, 255)
bbox = outim.getbbox()
outim = outim.crop(bbox)
outim.save(out)
print(out, outim.size)
