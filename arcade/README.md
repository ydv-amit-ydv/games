# Quick Arcade

Five one-tap games built for "just one more go": rounds last seconds, restart is instant,
difficulty ramps constantly, and every game keeps a best score on the device.

| Game | You | Skill |
|---|---|---|
| `stackr.html` | Tap to drop a sliding block on the tower. Overhang gets cut off; perfect drops keep (and grow) your width. | timing |
| `huehop.html` | Hop a ball up through spinning colour rings. Only your own colour is safe; grab the wheel to change colour. | timing, patience |
| `lanes.html` | Tap left/right to change lane, dodge barriers, collect coins. Speed never stops climbing. | reflexes |
| `ringpop.html` | Tap each circle as its outer ring closes on it. Perfects build a x2 ... x5 combo; three misses end it. | rhythm |
| `orbit.html` | Orbit a planet, tap to fly off along the dashed tangent and get caught by the next one. | aim, timing |

**Play:** open `index.html` (the menu) in any browser, on a phone or a desktop. No install, no server,
no network (a static host such as GitHub Pages works too).
**Keys:** Space / Enter / Up to tap or start, Left / Right (or A / D) to change lane in Neon Lanes.

`common.js` is the shared engine: scaling to any screen (logical 400 x 700 playfield), game loop, score and
best score, sound (WebAudio, mute button top right), particles, screen shake, and the start / game-over screens.
A game is just `QG.run({ id, name, hint, reset, tap, update, draw })`, so a new one is about 60 lines.
