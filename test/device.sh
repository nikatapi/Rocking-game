#!/usr/bin/env bash
# Runs inside the emulator job: install, launch, play by touch, check it survives.
set -euo pipefail
pkg=io.github.nikatapi.rockinggame
adb install -r rocking-game.apk
adb logcat -c
adb shell am start -W -n $pkg/.MainActivity
fail() { echo "::error::$1"; adb logcat -d | grep -E "rk:|chromium|AndroidRuntime|lowmemorykiller|am_kill|am_crash|Process $pkg|$pkg.*(died|crash|ANR)" | tail -40 || true; exit 1; }
# The page logs rk:title and rk:stage; a slow emulator can take a while, or miss a tap.
seen() { local i; for ((i = 0; i < $2; i++)); do adb logcat -d > log.txt; grep -q "rk:$1" log.txt && return 0; sleep 1; done; return 1; }
seen title 90 || fail "Title screen never came up"
sleep 3; adb exec-out screencap -p > device-1-title.png
read -r a b < <(adb shell wm size | tail -1 | grep -oE '[0-9]+x[0-9]+' | tr x ' ')
W=$(( a > b ? a : b )); H=$(( a > b ? b : a )); d=$(adb shell wm density | tail -1 | grep -oE '[0-9]+'); dp() { echo $(( $1 * d / 160 )); }
started=; for n in 1 2 3 4; do adb shell input tap $((W / 2)) $((H / 2)); if seen stage 10; then started=1; echo "Stage started on tap $n"; break; fi; done
[ -n "$started" ] || fail "Tapping never started the stage"
sleep 5
adb exec-out screencap -p > device-2-start.png
# Hold the right arrow near the left edge; the button is 64dp wide after a 76dp offset.
inset=$(adb shell dumpsys window displays | grep -oE 'DisplayCutout\{insets=Rect\([0-9]+' | head -1 | grep -oE '[0-9]+$' || echo 0)
x=$(( ${inset:-0} + $(dp 110) )); y=$(( H - $(dp 60) ))
adb shell input swipe $x $y $x $y 2500; sleep 1
adb exec-out screencap -p > device-3-ran.png
adb shell input keyevent BACK; sleep 1; adb exec-out screencap -p > device-4-paused.png
adb shell pidof $pkg || fail "App is no longer running"
adb logcat -d > log.txt
if grep -E "FATAL EXCEPTION|chromium.*(Uncaught|SyntaxError)" log.txt; then fail "App crashed or the page threw"; fi
if cmp -s device-2-start.png device-3-ran.png; then fail "Nothing moved on screen"; fi
