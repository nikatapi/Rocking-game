#!/bin/bash
set -u
pkg=io.github.nikatapi.rockinggame
picture() { adb exec-out screencap -p > look.png; python3 - "$1" <<'PY' || true
import sys, zlib, struct
d = open('look.png', 'rb').read(); i = 8; z = b''; w = h = 0
while i < len(d):
    n = struct.unpack('>I', d[i:i+4])[0]; t = d[i+4:i+8]
    if t == b'IHDR': w, h = struct.unpack('>II', d[i+8:i+16])
    if t == b'IDAT': z += d[i+8:i+8+n]
    i += 12 + n
r = zlib.decompress(z); s = w * 4 + 1; prev = bytearray(s - 1); seen = set(); total = n = 0
for y in range(h):
    f = r[y*s]; c = bytearray(r[y*s+1:(y+1)*s])
    for x in range(len(c)):
        a = c[x-4] if x >= 4 else 0; b = prev[x]; e = prev[x-4] if x >= 4 else 0
        if f == 1: c[x] = (c[x] + a) & 255
        elif f == 2: c[x] = (c[x] + b) & 255
        elif f == 3: c[x] = (c[x] + (a + b) // 2) & 255
        elif f == 4: p = a + b - e; pa, pb, pc = abs(p-a), abs(p-b), abs(p-e); c[x] = (c[x] + (a if pa <= pb and pa <= pc else b if pb <= pc else e)) & 255
    prev = c
    if y > h * .2 and y % 24 == 0:
        for x in range(int(w * .3), int(w * .7), 24): q = tuple(c[x*4:x*4+3]); seen.add(q); total += sum(q) / 3; n += 1
    if y > h * .6: break
print(f'picture at {sys.argv[1]}: {len(seen)} colours, brightness {total / max(1, n):.0f}')
PY
}
adb logcat -c; (adb logcat > all.log &) ; adb shell settings put secure immersive_mode_confirmations confirmed; adb install -r rocking-game.apk; adb shell am start -W -n $pkg/.MainActivity
adb shell am force-stop $pkg
for i in $(seq 1 2); do for v in index delay hw opacity opaque plain sysfont notext flat; do
  adb shell am force-stop $pkg; sleep 1; n=$(grep -c rk:title all.log); adb shell am start -n $pkg/.MainActivity -e page $([ $v = hw ] && echo "index -e hw 1" || echo $v) >/dev/null
  for k in $(seq 40); do [ "$(grep -c rk:title all.log)" -gt "$n" ] && break; sleep 1; done; sleep 6; echo "try $i $v"; picture $v
done; done
grep -oE 'rk:(canvases|gl)[^"]*' all.log | sort | uniq -c; grep -iE 'out of memory|GL_OUT|context lost|gralloc.*fail|allocat.*fail' all.log | cut -c1-220 | sort | uniq -c | sort -rn | head; exit 0
