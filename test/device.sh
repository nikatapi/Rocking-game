#!/usr/bin/env bash
# Runs inside the emulator job: install, launch, play by touch, check it survives.
set -euo pipefail
pkg=io.github.nikatapi.rockinggame
adb install -r rocking-game.apk
adb shell settings put secure immersive_mode_confirmations confirmed
adb logcat -c
adb shell am start -W -n $pkg/.MainActivity
fail() { echo "::error::$1"; adb logcat -d | grep -E "rk:|chromium:|AndroidRuntime|ANR in|Input dispatching timed out|lowmemorykiller|am_kill|am_crash|Process $pkg|$pkg.*(died|crash|ANR)" | tail -40 || true; exit 1; }
# The page logs rk:title, rk:hub and rk:stage; a slow emulator can take a while, or miss a tap.
seen() { local i; for ((i = 0; i < $2; i++)); do adb logcat -d > log.txt; grep -q "rk:$1" log.txt && return 0; sleep 1; done; return 1; }
seen title 90 || fail "Title screen never came up"
sleep 3; adb exec-out screencap -p > device-1-title.png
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
inset=$(adb shell dumpsys window displays | grep -oE 'DisplayCutout\{insets=Rect\([0-9]+' | head -1 | grep -oE '[0-9]+$' || echo 0)
# First the newsroom, then the door the player is standing at: its button is 80dp from the right, 128dp from the bottom.
entered=
for n in 1 2 3; do got_it; adb shell input tap $((W / 2)) $((H / 2)); if seen hub 10; then entered=1; echo "Newsroom opened on tap $n"; break; fi; echo "Tap $n on the title did nothing:"; state; done
[ -n "$entered" ] || fail "Tapping never opened the newsroom"
sleep 2; adb exec-out screencap -p > device-1b-newsroom.png
started=
for n in 1 2 3 4 5; do
  got_it
  # Every other try taps the door itself, in the middle of the screen.
  if [ $((n % 2)) = 1 ]; then adb shell input tap $((W - $(dp 80))) $((H - $(dp 128))); else adb shell input tap $((W / 2)) $((H / 2)); fi
  if seen stage 10; then started=1; echo "Stage started on tap $n"; break; fi
  echo "Tap $n did nothing:"; now=$(state); echo "$now"
  # A slow system app can put a "not responding" dialog over the game. Never hide one about the game itself.
  if ! grep mCurrentFocus <<<"$now" | grep -q "$pkg"; then echo "Another window is on top, closing it"; adb shell settings put global hide_error_dialogs 1; adb shell am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS >/dev/null; sleep 2; fi
done
[ -n "$started" ] || fail "Tapping never started the stage"
sleep 5
adb exec-out screencap -p > device-2-start.png
# Hold the right arrow near the left edge; the button is 64dp wide after a 76dp offset.
x=$(( ${inset:-0} + $(dp 110) )); y=$(( H - $(dp 60) ))
adb shell input swipe $x $y $x $y 2500; sleep 1
adb exec-out screencap -p > device-3-ran.png
adb shell input keyevent BACK; sleep 1; adb exec-out screencap -p > device-4-paused.png
adb shell pidof $pkg || fail "App is no longer running"
adb logcat -d > log.txt
if grep -E "FATAL EXCEPTION|chromium.*(Uncaught|SyntaxError)" log.txt; then fail "App crashed or the page threw"; fi
if cmp -s device-2-start.png device-3-ran.png; then fail "Nothing moved on screen"; fi
