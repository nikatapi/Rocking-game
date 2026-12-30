#!/usr/bin/env bash
# Runs inside the emulator job: install, launch, play by touch, check it survives.
set -euo pipefail
pkg=io.github.nikatapi.rockinggame
adb install -r rocking-game.apk
adb logcat -c
adb shell am start -W -n $pkg/.MainActivity
sleep 20; adb exec-out screencap -p > device-1-title.png
read -r a b < <(adb shell wm size | tail -1 | grep -oE '[0-9]+x[0-9]+' | tr x ' ')
W=$(( a > b ? a : b )); H=$(( a > b ? b : a )); d=$(adb shell wm density | tail -1 | grep -oE '[0-9]+'); dp() { echo $(( $1 * d / 160 )); }
adb shell input tap $((W / 2)) $((H / 2)); sleep 5
adb exec-out screencap -p > device-2-start.png
# Hold the right arrow near the left edge; the button is 64dp wide after a 76dp offset.
inset=$(adb shell dumpsys window displays | grep -oE 'DisplayCutout\{insets=Rect\([0-9]+' | head -1 | grep -oE '[0-9]+$' || echo 0)
x=$(( ${inset:-0} + $(dp 110) )); y=$(( H - $(dp 60) ))
adb shell input swipe $x $y $x $y 2500; sleep 1
adb exec-out screencap -p > device-3-ran.png
adb shell input keyevent BACK; sleep 1; adb exec-out screencap -p > device-4-paused.png
adb shell pidof $pkg
adb logcat -d > log.txt
if grep -E "FATAL EXCEPTION|chromium.*(Uncaught|SyntaxError)" log.txt; then echo "::error::App crashed or the page threw"; exit 1; fi
if cmp -s device-2-start.png device-3-ran.png; then echo "::error::Nothing moved on screen"; exit 1; fi
