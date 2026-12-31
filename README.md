# Rocking-game

Side-scroller based on the Rocking.gr editorial team: one short stage per editor. Stages so far: Αντώνης Καλαμούτσος (Atlantic coast, bass), Χρήστος Καραδημήτρης (Theatre of Dreams, light that switches between two worlds), Βλάσης Λέττας (graph-paper forest, an off-key voice that turns every curve upside down), Αντώνης Μαρίνης (inside a computer, booklet pages that become platforms and block beams), Μάνος Κορνηλάκης - Ορφανουδάκης (a storybook map that folds, joining two distant creases), Αντώνης Αντωνιάδης (a factory that turns into a disco, a dance step that recharges on the beat), Ειρήνη Τάτση (a sea that rises and falls with the quiet and loud bars, a plank to ride) and Παντελής Κουρέλης (a night of gigs over the crowd, swinging on an instrument cable).

The title opens a map: a record on the newsroom desk whose label is the Rocking.gr "R!". The letters are the roads and every editor has a point, including those without a stage yet (`SOON` in `src/engine/HubScene.ts`; take a name out when its stage goes into `src/stages/index.ts`). The dot of the "!" is a clock that nears midnight as editors come back.

    npm install
    npm run dev      # play while editing
    npm run build    # one self-contained file: dist/index.html
    npm test         # after a build; needs Playwright with Chromium

Keys: arrows or A/D to move, Space or Z to jump, X to throw, C for the stage's power, or to enter a stage from the map (Enter works too), Space for the whole map, V for a helper, P to pause, M to mute. Phones get on-screen buttons.

- `src/stages/` holds stage data only. A new stage starts as a copy of an existing one and is listed in `index.ts`. Finding all five records in a stage makes its editor a one-use helper in the others; progress is kept in the browser.
- `src/engine/art.ts` paints all graphics in code, `audio.ts` synthesises all music and sound.
- `src/engine/StageScene.ts` holds the rules, enemies and boss.

Record covers, music and characters are original. The rescued editor is drawn hooded and faceless, not as a likeness.

## Android and web builds

Every push runs `.github/workflows/build.yml`: gameplay tests, an APK, then an install-and-play check on an Android emulator.

- **APK:** Releases > "Test build" > `rocking-game.apk`. Each build installs over the previous one.
- **Web:** pushes to `main` publish to GitHub Pages once the repo is public and Settings > Pages > Source is "GitHub Actions".

`android/` is a small WebView shell around `dist/index.html`, with no permissions. `android/debug.keystore` is a test key, not for a store release.
