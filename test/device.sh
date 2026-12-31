#!/usr/bin/env bash
# Runs inside the emulator job: install, launch, play by touch, check it survives.
set -euo pipefail
pkg=io.github.nikatapi.rockinggame
adb install -r rocking-game.apk
adb shell settings put secure immersive_mode_confirmations confirmed
# A new emulator's own apps are slow to start, and their "not responding" dialogs would cover the game. One about the game itself still fails the check below.
adb shell settings put global hide_error_dialogs 1
adb logcat -c
adb shell am start -W -n $pkg/.MainActivity
# How much is drawn in the middle of the screen, away from the buttons: distinct colours and mean brightness.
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
fail() { echo "::error::$1"; adb logcat -d | grep -E "rk:|chromium:|AndroidRuntime|ANR in|Input dispatching timed out|lowmemorykiller|am_kill|am_crash|Process $pkg|$pkg.*(died|crash|ANR)" | tail -40 || true; exit 1; }
# The page logs rk:title, rk:hub and rk:stage; a slow emulator can take a while, or miss a tap.
seen() { local i; for ((i = 0; i < $2; i++)); do adb logcat -d > log.txt; grep -qE "rk:$1" log.txt && return 0; sleep 1; done; return 1; }
seen title 90 || fail "Title screen never came up"
sleep 3; adb exec-out screencap -p > device-1-title.png; picture title
read -r a b < <(adb shell wm size | tail -1 | grep -oE '[0-9]+x[0-9]+' | tr x ' ')
W=$(( a > b ? a : b )); H=$(( a > b ? b : a )); d=$(adb shell wm density | tail -1 | grep -oE '[0-9]+'); dp() { echo $(( $1 * d / 160 )); }
# What is on top, which way up, and whether the title is still drawing (its prompt blinks).
state() {
  adb shell dumpsys window | grep -E 'mCurrentFocus|mFocusedApp' | sort -u || true; adb shell dumpsys window displays | grep -oE 'cur=[0-9]+x[0-9]+' | head -1 || true
  adb exec-out screencap -p > s1.png; sleep 0.4; adb exec-out screencap -p > s2.png; if cmp -s s1.png s2.png; then echo "screen: frozen"; else echo "screen: animating"; fi
}
# Android's one-time "Viewing full screen" notice covers the app until its button is pressed.
got_it() {
  adb shell dumpsys window | grep mCurrentFocus | grep -q ImmersiveModeConfirmation || return 0
  local box; box=$(adb exec-out uiautomator dump /dev/tty 2>/dev/null | grep -oE '<node[^>]*(resource-id="android:id/ok"|text="Got it")[^>]*' | grep -oE '\[[0-9]+,[0-9]+\]\[[0-9]+,[0-9]+\]' | head -1 | grep -oE '[0-9]+' | tr '\n' ' ' || true)
  if [ -n "$box" ]; then set -- $box; echo "Pressing Got it at $(( ($1 + $3) / 2 )),$(( ($2 + $4) / 2 ))"; adb shell input tap $(( ($1 + $3) / 2 )) $(( ($2 + $4) / 2 )); else echo "Got it button not found, sending Enter"; adb shell input keyevent TAB; adb shell input keyevent ENTER; fi
  sleep 2
}
# How often the page has logged something, and waiting for that to exceed a number.
count() { adb logcat -d > log.txt; grep -cE "rk:$1" log.txt || true; }
more() { local i; for ((i = 0; i < $3; i++)); do [ "$(count "$1")" -gt "$2" ] && return 0; sleep 1; done; return 1; }
# The page logs where its buttons are; the window itself may start beside a camera cutout.
button() {
  local x y f; read -r x y < <(adb logcat -d | grep -oE "rk:btn-$1 [0-9]+ [0-9]+" | tail -1 | cut -d' ' -f2-)
  f=$(adb shell dumpsys window windows | grep -A40 "Window{.*$pkg" | grep -oE '[ m][fF]rame=\[[0-9]+,[0-9]+\]' | head -1 | grep -oE '[0-9]+,[0-9]+' || echo 0,0); f=${f:-0,0}
  echo $(( x + ${f%,*} )) $(( y + ${f#*,} ))
}
# Holding an arrow button until the page logs the result. The position is read again each time, in case the layout has moved.
hold() {
  local n x y
  for n in 1 2 3; do got_it; read -r x y < <(button "$1"); adb shell input swipe $x $y $x $y 2500; if seen "$2" 8; then echo "The $1 arrow at $x,$y worked on try $n"; return 0; fi; echo "The $1 arrow at $x,$y did nothing on try $n:"; state; done
  return 1
}
newsroom() {
  local n h; h=$(count hub)
  for n in 1 2 3; do got_it; adb shell input tap $((W / 2)) $((H / 2)); if more hub "$h" 10; then echo "Newsroom opened on tap $n"; sleep 2; return 0; fi; echo "Tap $n on the title did nothing:"; state; done
  return 1
}
newsroom || fail "Tapping never opened the newsroom"
adb logcat -d | grep -oE 'rk:btn.*' | cut -d'"' -f1; adb shell dumpsys window windows | grep -A40 "Window{.*$pkg" | grep -iE 'frame=|cutout' | head -4 || true
adb exec-out screencap -p > device-1b-newsroom.png; picture map
# Holding the up arrow walks along the map to at least one more point.
hold up 'near [1-9]' || fail "The up arrow did not walk anywhere"
# Back leads to the title, and from there the map starts at the first point again.
t=$(count title); adb shell input keyevent BACK; more title "$t" 10 || fail "Back did not return to the title"
sleep 2; newsroom || fail "The newsroom did not open a second time"
read -r x y < <(button bass); echo "Door button at $x,$y"
started=
for n in 1 2 3; do
  got_it; adb shell input tap $x $y; if seen stage 10; then started=1; echo "The door button started the stage on tap $n"; break; fi
  echo "Tap $n did nothing:"; now=$(state); echo "$now"
  # A slow system app can put a "not responding" dialog over the game. Never hide one about the game itself.
  if ! grep mCurrentFocus <<<"$now" | grep -q "$pkg"; then echo "Another window is on top, closing it"; adb shell settings put global hide_error_dialogs 1; adb shell am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS >/dev/null; sleep 2; fi
done
[ -n "$started" ] || fail "The door button never started the stage"
# The stage logs its name before it loads, which takes the emulator's software renderer many seconds.
seen playing 60 || { state; fail "The stage never started running"; }
sleep 1; adb exec-out screencap -p > device-2-start.png; picture stage
hold right ran || fail "The right arrow did not move the player in the stage"
adb logcat -d | grep -E 'rk:(stage|playing|ran|draw|gl)' | cut -c1-330; sleep 1
# The page says the player ran; the picture has to follow. The emulator's software renderer can lag, so give it time.
moved=; for n in $(seq 12); do adb exec-out screencap -p > device-3-ran.png; if ! cmp -s device-2-start.png device-3-ran.png; then moved=1; echo "The picture moved on look $n"; break; fi; sleep 1; done
if [ -z "$moved" ]; then state; picture "the end"; adb logcat -d | grep -iE "rk:(draw|gl)|webgl|GpuChannel|CommandBuffer|OpenGLRenderer|EGL_|GL error|context.?lost" | tail -20 | cut -c1-260; echo "PICTURE-START"; base64 -w 0 device-3-ran.png; echo; echo "PICTURE-END"; fail "The game runs but the picture stays the same"; fi
adb shell input keyevent BACK; sleep 1; adb exec-out screencap -p > device-4-paused.png
adb shell pidof $pkg || fail "App is no longer running"
adb logcat -d > log.txt
if grep -E "FATAL EXCEPTION|chromium.*(Uncaught|SyntaxError)" log.txt; then fail "App crashed or the page threw"; fi
if grep -E "ANR in $pkg" log.txt; then fail "The game stopped responding"; fi
