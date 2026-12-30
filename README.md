# Rocking-game

Side-scroller based on the Rocking.gr editorial team: one short stage per editor. This is the pilot, for Αντώνης Καλαμούτσος.

    npm install
    npm run dev      # play while editing
    npm run build    # one self-contained file: dist/index.html
    npm test         # after a build; needs Playwright with Chromium

Keys: arrows or A/D to move, Space or Z to jump, X to throw, C for bass, P to pause, M to mute. Phones get on-screen buttons.

- `src/stages/` holds stage data only. A new stage starts as a copy of `kalamoutsos.ts`.
- `src/engine/art.ts` paints all graphics in code, `audio.ts` synthesises all music and sound.
- `src/engine/StageScene.ts` holds the rules, enemies and boss.

Record covers, music and characters are original. The rescued editor is drawn hooded and faceless, not as a likeness.

## Android and web builds

Every push runs `.github/workflows/build.yml`: gameplay tests, an APK, then an install-and-play check on an Android emulator.

- **APK:** Releases > "Test build" > `rocking-game.apk`. Each build installs over the previous one.
- **Web:** pushes to `main` publish to GitHub Pages once the repo is public and Settings > Pages > Source is "GitHub Actions".

`android/` is a small WebView shell around `dist/index.html`, with no permissions. `android/debug.keystore` is a test key, not for a store release.
