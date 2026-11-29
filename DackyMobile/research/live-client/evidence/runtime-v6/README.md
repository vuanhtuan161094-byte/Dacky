# Chromium runtime evidence — V6

Captured 2026-11-29 from the integrated Dacky web app in Chromium. The screenshots use the isolated `QA advanced` fixture created by `qa/playtest-fixtures.mjs`; they do not contain live-account or other-player data.

The capture includes 13 primary navigation screens, 6 event tabs, 4 hero tabs, 2 landscape mobile views, and 9 Loạn Chiến states (gate, dispatch, post-battle, report, replay). Desktop captures use 1440×900; landscape captures use 844×390. File hashes and dimensions are in [manifest.json](manifest.json); individual interaction outcomes are in [playtest-results.json](playtest-results.json).

`accelerated-browser-battle-and-replay.mp4` is an H.264 video encoded from screenshots of the real browser game and replay UI during the accelerated local playthrough. The combat model and NPC settlement run locally; this is not footage from the original game's server.

The corresponding interaction run reports 95 PASS / 0 FAIL and zero browser page errors. It covers ordinary combat, report replay, offline HTML, the first and second Loạn Chiến matrices, and the +20% matrix effect on the second battle. UI capture is evidence of the rendered screens, not final visual acceptance.
