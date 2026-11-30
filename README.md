# Games

Browser games that run straight from GitHub Pages, no install.

| Game | Play | About |
|---|---|---|
| **Bumblebloom** | [`bumblebloom/`](bumblebloom/) | Tap-to-fly garden race for 1–8 players: pollinate flowers, grow vines, dodge predators. [Rules and how it works](bumblebloom/README.md). |
| **The Last Garden** | [`last-garden/`](last-garden/) | Treasure race through a hedge maze for live events: three levels, tournaments up to 300, organiser view and big screen. [How it works](last-garden/README.md). |
| **Quick Arcade** | [`arcade/`](arcade/) | Five one-tap games (Stackr, Hue Hop, Neon Lanes, Ring Pop, Orbit Snap) on one small shared engine. Single player, no server. [About](arcade/README.md). |

## Publishing on GitHub Pages

Settings → Pages → *Build and deployment*: **Deploy from a branch**, branch **main**, folder **/ (root)**.
The site appears at `https://<user>.github.io/games/`.

Bumblebloom and The Last Garden work in two modes from the same files (Quick Arcade needs neither: it is plain static pages):

- **Browser mode** (GitHub Pages): the player who makes a garden hosts it in their own tab; everyone
  else joins with the 6-letter code over a direct browser-to-browser connection.
- **Server mode**: `python bumblebloom/server.py` or `python last-garden/server.py` on a laptop, for events on a local Wi-Fi with no internet
  (and, for The Last Garden, for tournaments bigger than a few dozen runners).

This repo is the latest version of both games. `Game 3/` in the `claude_projects` repo and the
`Claude_game` repo are kept in step with `bumblebloom/` and `last-garden/` here; make changes here first.
