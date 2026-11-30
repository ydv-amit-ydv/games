# The Last Garden

A three-level treasure race through a living hedge maze, for live events.
Gather gold from chests, carry it back to the idol at the heart of the maze to bank it,
and watch who you pass: when two figures meet, whoever carries **less** takes a cut from
whoever carries **more**. Passersby play by the same rule.

| Level | Runners | What it is |
|---|---|---|
| **The Forest** | up to 300 | open glades, tracks, a river with bridges and ferries |
| **The Ruins** | the top 50 | collapsed courtyards and vine-eaten walls |
| **The Temple** | the last 10 | the inner sanctum around the idol; names are shown |

Gold left at the idol is safe and counts in full; gold still in your hands counts half.
Nobody can be robbed on the idol's doorstep, and loitering by the idol stops you robbing others.

**Who to meet.** You are the red-cloaked walker. Everyone else, runner or passerby, wears a
cloak coloured by what meeting them would do to your purse right now:

| Cloak | Means |
|---|---|
| **orange**, deeper for a bigger gap | they carry less than you: they would take a cut of your gold |
| **blue**, deeper for a bigger gap | they carry more than you: you would take a cut of theirs |
| **yellow** | nothing would change hands: equal purses, the sanctuary, a robbery just happened (3 s cooldown), or the poorer one is loitering at the idol |

Only the colour level is sent, never anyone's actual gold.

The screen stays clean: the colour key is not drawn over the garden but sits behind the **?** button
(with the rules), and no label floats over your own figure until you have banked gold.

**The whole map** uses the garden's own pictures, kept small (about a corridor wide) so the
hedges and turns stay readable: the same cloaked walkers, little chests of both kinds (bonus
chests glow violet), and the golden temple idol at the heart.

## Two ways to run it

The same pages work both ways. When they load they check whether a Last Garden server is
answering, and pick the mode by themselves.

### A. Browser mode: GitHub Pages, nothing to install

Open `index.html` from GitHub Pages.

1. The organiser taps **New tournament** and picks a start delay. **That tab now runs the
   tournament**, so keep it open and in front until the champion is crowned.
2. Runners open the same page on their phones and use **Join by code**, or `index.html?code=CODE`.
3. The organiser's aerial view is `admin.html?code=CODE`, and the big-screen join poster with
   its QR code is `board.html?code=CODE`.
4. **Try it alone first** (the 90-second practice run) works entirely inside one tab, offline.

Phones connect straight to the host tab (WebRTC). PeerJS's free public broker only
introduces the browsers; the tournament code is the host tab's address there.

Limits of browser mode:
- **One tab is the whole tournament.** If it is closed or put in the background on a phone,
  the tournament stops, so host from a laptop. A runner whose phone drops can reload and rejoin.
- **Size.** A browser can hold a few dozen direct connections comfortably, not 300. For a
  big event, use server mode.
- Some strict school, office or mobile-carrier networks block browser-to-browser connections.
- The crash snapshot to disk exists only in server mode.

If the host's phone sleeps for a moment (switching apps to share the code is enough), runners
already in keep playing, and the host's tab reconnects by itself with the **same code**. Someone
joining meanwhile sees "Looking for tournament …" and gets in once the host is back (it keeps
trying for 30 seconds). Codes ignore spaces, dashes and lower case, and never use 0, O, 1, I or L.
To use a self-run PeerJS server instead of the public one, add `?broker=host:port` to the address
(`npx peer --port 9000`); `?broker=public` switches back.

**No permission prompts: the relay.** Players join through a free public relay (an MQTT broker,
reached over an ordinary secure WebSocket, the same kind of connection any web page makes). It opens
no network ports, so neither the browser nor the computer's firewall asks "allow … on public or
private networks?", and it works on networks that block direct links. A direct browser-to-browser
link is only tried if no relay answers within a few seconds. Notes:
- Relays used, in order of preference: `broker.emqx.io`, `broker.hivemq.com`, `test.mosquitto.org`
  (ports 8084 / 8884 / 8081). `?relay=wss://your-broker/mqtt` uses your own; `?relay=off` turns the relay off.
- They are public test brokers: anyone who knows the code could read the tournament's messages (names,
  positions, gold). Nothing else is sent.
- The relay suits small groups (up to about 8–10 devices); for a big event use server mode.

**If joining fails**, the message ends with how far it got, for example
`(helper ✓ · service ✓ · garden ✓ · link no route found)`:

| Step | ✗ means |
|---|---|
| helper | the connection script could not load (offline, or both CDNs blocked) |
| service | the PeerJS broker could not be reached from this network |
| tournament | no host is registered under that code right now (wrong code, or the host's tab is asleep or closed) |
| link | the host answered, but the two networks would not let the browsers link up |

The link step tries a direct route first (STUN), then free relays (TURN), including one over
TCP/TLS on port 443, which nearly every network allows. Free relays can be busy. For an event, add
your own: create a free account at a TURN provider (for example Metered), then open the game once
on each device with `?turn=turns:YOUR-HOST:443?transport=tcp|USERNAME|PASSWORD` (remembered on that
device; `?turn=none` forgets it). Or run server mode on a laptop on the same Wi-Fi, which needs none of this.

### B. Server mode: `python server.py`

```bash
cd last-garden
python server.py            # Python 3.8+, no packages to install
```

It prints the game address, the organiser view (`/admin`) and the big screen (`/board?code=CODE`).
This is the mode for big events on a local Wi-Fi: it handles 300 runners, needs no internet,
and saves a snapshot every few seconds so a restart loses nothing.

## Files

| File | Role |
|---|---|
| `index.html` | the runner's phone: login, waiting room, the maze (top-down and 3D), standings, talk |
| `admin.html` | the organiser's aerial view: everyone on the map, controls, announcements |
| `board.html` | the big screen: join poster with QR, then live standings |
| `painted.js`, `atlas.js` | the hand-painted garden art |
| `qr.js` | a QR encoder, so the big screen needs no network |
| `server.py`, `world.py` | server mode: the tournament and world generation in Python |
| `world.js`, `sim.js` | browser mode: the same world generation and tournament in JavaScript |
| `net.js` | picks the mode: a real WebSocket to the server, or a stand-in that talks to the host tab |

`world.js` and `sim.js` are line-for-line translations of `world.py` and `server.py`, so a rule
changed in one belongs in the other. The JavaScript world uses its own seeded random numbers,
so a seed grows a different (but equally valid) maze than Python would.

This is the only copy of the game: it began in a separate repository (now removed) and gained browser mode here.
