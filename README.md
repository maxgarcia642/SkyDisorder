# SkyDisorder

## `rosebud/` — The Quillhaven Build (current)

The playable game lives in [`rosebud/`](rosebud/). It needs no build step: `index.html`,
61 small scripts in `rosebud/src/` that share one global scope, `main.js` to wire them
together, and 62 pictures.

**What it is.** A golf arcade in the manner of the 1996 Neo Geo classics, set in the
fictional Ozark Ambition Corridor™. Found a company, golf it through eight worlds and
34 designed holes, and ring the bell at the end. Between holes Quillhaven comes by:
performance reviews, pitches, official letters, ceremonial spoons, the pivot table.

**How it plays.**
- Three presses hit a ball: start the swing, stop at the yellow mark for power, stop in
  the green zone for a clean strike. Late slices, early hooks.
- Ask the ball for a shape: a draw or a fade, high or low, or both at once. The pad on the
  left does it, or Q and E for the bend and R and F for the height. The dots, the map and
  the mark on the meter follow. It comes after the first hole and goes for one shot.
- Eight clubs, wind, lies, slopes, sand, water, out of bounds, and greens that break.
  The dotted line shows where the ball goes; on the green it shows the break, and arrows
  on the grass run downhill.
- One rival a world plays the same hole. Win holes, keep thy equity.
- Twelve arcade cabinets (Pong, Breakout, Tetris, 2048 and others) as warm-ups, reviews
  in mid-air, training and an arcade of their own. All are short and can be skipped, one
  at a time or all of them for good, and they come easy, normal or hard.
- Mouse, keyboard or touch. With the keyboard alone, TAB walks over a page and ENTER
  presses what is marked. The run is saved after every shot. If the browser has no
  WebGL, the course is shown from above and plays the same.

**Accessibility settings.** They stand on the page SETTINGS, which opens from the menu and, in
the middle of a hole, from the pause page. They are saved.
- LARGE TEXT: everything half as large again. Long pages scroll.
- HIGH CONTRAST: bright letters on black, at least 7 to 1, and clear edges. The picture of
  the course keeps its colours.
- HOLD TO SWING: one press a shot. Hold a key, the mouse or a finger, let go at the mark.
- STEADY SWING: two presses instead of three, none of them for the timing.
- MINI-GAMES: easy, normal or hard. SKIP MINI-GAMES: no warm-up and no review in mid-air,
  and nothing is lost by it.
- CALM MOTION: no shaking, blinking or fly-over. SLOW READING: every line stays twice as
  long, and a page keeps the last 80 lines that were said.

What is not there yet: words for a screen reader, and a check of the colours for people who
see colours differently.

**Run it.** Serve the folder and open it, for example `npx serve rosebud`.

**Check it.**

```bash
node rosebud/verify-stub.mjs     # 47 checks: boots, a hole from tee to result, six holes in a row, saves, all nine cabinet engines, keyboard, messages, the text on every page with and without the accessibility settings
node rosebud/tests/golf.mjs      # 18 checks: clubs, all 34 holes, shots with a shape, putting, penalties, steady swing, skill
node rosebud/tools/one-file.mjs  # writes rosebud/dist: index.html, one joined main.js, the pictures (zip it for itch.io)
```

See [`rosebud/BUILD_REPORT.md`](rosebud/BUILD_REPORT.md) for what changed and what was
measured, and [`rosebud/THIRD_PARTY_NOTICES.md`](rosebud/THIRD_PARTY_NOTICES.md) for the
open-source projects the ball flight, the hills and the sounds come from.

---

# SkyDisorder v3.0 (legacy Next.js prototype)

**Breaking the ground with no land order at all. Try Google products like NotebookLM, Gemini, and their Labs #MayOrMayNotBeSponsored**

A chaotic, interconnected multi-repo platform styled as a retro golf arcade machine game inspired by Neo Turf Masters (1996 Neo Geo). This satirical startup app turns a collective of what seems to be **various repository programs** into a playable, gamified entity.

## Run

```bash
git clone https://github.com/maxgarcia642/SkyDisorder.git
cd SkyDisorder
npm install
npm run dev
```

Open `http://localhost:3000`.

## What's In v3.0

### 405 Entities Integrated as Game Characters

Every repo from the Sky Disorder folder plus 21 satirical investor parodies are mapped to startup-themed game entities:

| Role | Count | Purpose |
|------|-------|---------|
| Minigames | 25 | Playable game challenges |
| Sponsors | 35 | Fund your startup (includes 8 parody VC firms) |
| Employees | 44 | Hire them, increase burn rate |
| Competitors | 16 | Rival startups gaining on you |
| Hazards | 22 | Course obstacles that cost you money |
| Powerups | 26 | Shop items with real gameplay effects |
| Events | 23 | Random occurrences during gameplay |
| Milestones | 33 | Achievements to unlock |
| Caddies | 139 | AI advisors rotating tips |
| Courses | 16 | Background themes for the arcade |
| Clubhouses | 2 | Full app showcases |
| Trophies | 12 | Proof of completed projects |
| Equipment | 14 | Unlockable dev tools |

#### Investor Satire Entities (NEW)

21 parody versions of real-world investors from Ordinal/Breakground AI and Acres/AcreTrader backers:

- Breaking Artificial Glass and Running on Intelligent Ground (legendary sponsor)
- Narnia's Vance-Thiel Dark Pool Syndicate (legendary sponsor)
- Misunderstood Anthill Group (legendary sponsor)
- Natural Disasters (legendary hazard)
- Land Traitors (epic competitor)
- Out-of-Order Kiosk (epic hazard)
- W Family's Razor Blade Fund (epic hazard)
- Betting on Money Printers Fund (epic sponsor)
- And 13 more satirical VC/PE entities across sponsors, hazards, events, caddies, and powerups

### 20 Playable Minigames

Coffee Pour, Tactical Strike, Taste Radar, Snake, Number Guess, Real or Bot, Map Finder, Plant Water, Food Rush, Debate Judge, Code Puzzle, Bowling Strike, Docker Dash, Git Rebase, Bug Squash, Stock Ticker, Type Racer, Firewall, 2048, Tic-Tac-Toe

### Startup Simulation

- Funding rounds: Bootstrapped through IPO/Acquired/Bankrupt
- Hire/fire employees from repos (affects burn rate)
- Competitor tracker with threat levels
- Board meetings with demands
- Milestone tracker with unlock conditions
- Game over: runway hits 0, equity drops below 10%, or you IPO

### Gameplay

- Each repo is a "hole" on a chaotic golf course
- Click features to swing (power + accuracy meters)
- Earn sponsorship money, build streaks for partnerships
- Random hazards from the registry can penalize your swing
- Random events fire after swings (10% chance)
- Sponsor Shop with real gameplay effects from registry powerups
- AI Caddy rotates through 139+ advisors
- Chaos News Feed generates headlines from event entities
- 3 strikes and you're out

### Custom Assets

Upload your own images to use in-game (PNG/JPEG/GIF/WebP, max 2MB)

## Tech

- Next.js 14 (App Router)
- Zustand for state management
- Zero external UI libraries -- pure CSS arcade aesthetic
- Server-side repo scanning via `fs`
- Client-side file upload
- Mobile/touch friendly
- localStorage persistence for leaderboard, money, and purchases
