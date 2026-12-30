# SkyDisorder — BUILD REPORT

## v7: SHOTS WITH A SHAPE (2026-12-29)

Up to v6 there was one way to hit the ball with a club: straight, at the club's usual height. Now the player can
ask for a draw or a fade, for a high ball or a low one, and for both together. That gives the wind, the trees
and the firm greens an answer other than another club.

### What changed

- **The pad SHOT** on the left has nine buttons: DRAW and FADE at the sides, HIGH and LOW above and below, the
  mixed shots in the corners, straight in the middle. Keys: Q and E for the bend, R and F for the height. With
  LARGE TEXT it is the name of the shot and four arrows. It is not there on the first hole of all, where there
  is enough to learn, nor on the green, and its keys do nothing there either. A shape goes for one shot: the next
  ball flies straight again. On a phone held sideways the buttons are about 25 px; WCAG 2.2 asks for 24 at least.
- **What the shapes do.** A draw starts right of the target and comes back to it from there, a fade the other way
  round. A high ball clears more, stops sooner and loses a little distance. A low one stays under the wind and
  runs on. The dots, the ring, the line on the little map, the distance on the club's plate, "PLAYS" and the mark on
  the meter all belong to the shot that was asked for. A mistimed swing bends the ball on top of that.
- **Something in the way.** When a tree or a rock stands in the line, a red sign shows where the ball would hit it, and
  the caddy tries the other shapes. If one gets past, the hint says which: "In the way! A high draw gets past it".
- **The mark** on the meter is for the distance to the target, also when something stands in the line. In v6 the
  tree counted, and the mark could jump to MAX though the target was in reach.
- **The dots** end where the mark sends the ball. In v6 they ended at 100% also when the mark stood above that.
- **The slope of the green** can be seen on the grass itself, not only on the little map: small arrows run downhill,
  faster and redder where it is steeper. With CALM MOTION they stand still.
- **While the ball flies** its distance and its height run along. After it has come down, a shape that worked is said
  aloud ("A HIGH DRAW, AS CALLED"), a drive beyond the usual reach is A MIGHTY DRIVE, and an approach within 1.6 m is NEXT TO THE
  FLAG. Quillhaven has six new lines about balls that do as they are told.
- **The distance at the ring** never stands behind a hint any more, at either size.

Scores, saves, holes, rivals and prices are untouched. A run of v6 can be played on.

### Measured

| Check | Result |
|---|---|
| `tests/golf.mjs` | 19 of 19, six of them new |
| `verify-stub.mjs` | 47 of 47, one of them new; the new states of the course are in the checks of every page |
| Straight shots | 391 strokes of three simulated players on all 34 holes end where they did in v6, each compared by itself, to the centimetre; 510 whole holes went the same way |
| Where a shaped tee shot ends | 171 shots in reach, all 34 holes: half of them within 0.2% of the distance from the target, all within 1.1% |
| Driver at full power, flat ground | straight 283 yd and 27 m high; draw 280 yd, 30 yd of bend; high 268 yd and 36 m; low 255 yd and 13 m |
| 7 iron | straight 166 yd and 26 m high; draw 165 yd, 21 yd of bend; high 152 yd and 31 m; low 165 yd and 15 m |
| Wind of 16 mph across, driver | moves the straight ball 24 yd, the high one 29, the low one 13 |
| Something in the way | with one tree put into the line on every hole the caddy found a way past it 95 of 96 times |
| Working out a shot | straight 3 ms, with a shape 6 ms in the middle and 13 at most, once per change |
| A picture on the green | about 2 ms more than in v6 (11 instead of 9) without a graphics card; at the tee the same |
| The distance on the club's plate | every club in all nine shapes, from fairway, rough and sand, with and without a distance boost: within 5 cm of what the simulated ball does |
| Fifteen deliberate mistakes | all fifteen noticed by the checks |

### Known limits

- On the designed holes something rarely stands in the line: at 9 of 558 places where a simulated player of middling
  skill came to lie, and at 4 of those no shape got past it. Then the hint says to aim beside it.
- The dots, the mark and the caddy's advice are for still air, as they always were. In a strong wind a ball can drift into
  a tree that it would get past without it.
- The rival and the simulated players hit straight balls only.
- How much a ball bends and how high it goes was chosen by numbers and pictures. Nobody has played whole rounds with it yet.

## TEXT AT THE USUAL SIZE (2026-12-28)

The pass for the accessibility settings (next section) also found twelve places where text was cut off,
covered or too dark without any of those settings. They were older than that pass, so its report listed them
as known limits. The review of this pass led to a thirteenth, and a closer look at the course to the last. All
fourteen are fixed, and the checks of that pass look at the usual size and the usual colours now as well. No
joke was shortened for it: a text got more room, another line, or smaller letters, none of them below 16.

### What changed

- **THE LEDGER** says the whole of what moved a faction, in up to three lines. 39 of 154 notes lost their
  end before, and the end often says what a feud costs.
- **Feuds.** THE FIRM and THE PIVOT TABLE have room for all eleven at once. From four on, the text ran under
  the button PIVOT on the first and over both edges of the page on the second.
- **The menu.** The plate of the ARCHITECT'S DESK gets longer with his note (17 of 60 lost their end), and
  the longest motto fits its plate.
- **THE BENCH** has four lines for what somebody says instead of two (12 of 84 were cut off), and a long one
  stays up for as long as it takes to read.
- **PERFORMANCE REVIEW.** Everybody is heard to the end. Long lines were cut off, and when the page was full
  the last one was left out. Now the letters of all of them get a little smaller together.
- **REPO DISCOVERY.** The name of a folder has a line of its own, or two. It ended after 40 letters without a
  sign and touched the languages beside it.
- **The verdict.** Six of the twenty titles stood out less than 3 to 1 from the page, two of them (BLUE-CHIP
  CONTRARIAN ASSET and ADJUNCT OF THE PANOPTICON) only 1.2 and 1.5. Their letters are lighter now, none below
  4.5 to 1. The glow behind them keeps its colour.
- **2048.** The word "Syndicate" no longer touches the board, at both sizes.
- **On the course** words about a shot go first: the distance at the ring and the name over the rival's ball
  wait until they are gone. All of them stand in the middle. After 87 of 92 shots that ended short of the
  green a number such as "193 YD" lay on "FAIRWAY" or on the line under it (with LARGE TEXT and with HOLD TO
  SWING it waited already), and after 25 of 139 shots the name lay there, for 1.3 seconds at most. With LARGE
  TEXT the name did so after 30 shots, for up to 1.7 seconds, and on the word after a putt as well. The
  distance comes back 0.4 to 0.6 seconds after the ball may be hit again. The rival's ball itself stays.
- **Text on a background picture.** Another world has another picture, and some are light. In world 2 the hint
  at the foot of the menu stood out only 1.4 to 1 and the news 2.5 to 1; the empty places on the BENCH had 2.7
  to 1, and "time" beside a mini-game just under 3 to 1. The foot of the menu has a plate now, the other words
  have a lighter colour of the game.
- **Messages on a page** stand in a strip along the upper edge, in one line or two, and the title makes way
  for it. They used to lie over the title on 39 of 48 pages, and on 8 also over buttons, which were pressed by
  whoever only wanted to put the message away. So that the strip stays low, a long message has smaller letters
  there: 129 of 607 have 16 to 18 instead of 20. On the course and with LARGE TEXT messages look as they did.
- **For whoever adds a page.** `UI.fit` (`ui/kit.js`) puts a text of unknown length into a place of a given
  width and height. The upper 32 units of a page belong to a message while one is up: no button there, and
  what the page shows begins at 54. A text on a background picture needs a rim, or glass behind it that is dark
  enough for any picture: the check counts the worst there could be, from black to white.

### Measured

| Check | Result |
|---|---|
| `node verify-stub.mjs` | ALL CHECKS PASSED (46, one of them new), 5 runs out of 5 |
| `node tests/golf.mjs` | ALL 13 GOLF CHECKS PASSED |
| The new check on the game before this pass | fails: 28 of the 89 states have a fault, 39 of the 48 on which a message can be up, and 15 of the 33 lists. Now none has |
| The fourteen faults put back one at a time, and fourteen parts of their repairs | all 28 are caught |
| 1,653 lines, letters, pitches, jokes, names and clocks of which a page shows one at a time (new: up to eleven feuds at once, and every message), each at the usual settings and with LARGE TEXT and HIGH CONTRAST | none cut off, covered, wider than its box or on another text. At the usual settings none below 3 to 1, with HIGH CONTRAST none below 7 to 1 |
| The 89 states against the version before | at the usual size 50 are drawn exactly the same, with LARGE TEXT 67, with LARGE TEXT and HIGH CONTRAST 68. The others are the places above: 19 of them are mini-games, with four labels in another colour |
| The course in 3D, run with a stand-in for the graphics card, at the usual size and with LARGE TEXT, every picture: 209 shots for the name over the rival's ball, 92 for the distance | neither lies on words about a shot, and both come back |
| Contrast on the real pictures, measured in Chromium around the letters of 110,186 texts: each of the 89 states on every background it can have, with LARGE TEXT down to the end of the page | every text has at least 3.2 to 1, except for the digits of tic-tac-toe (below). In three texts one spot as wide as a letter has less, 2.0 at the lowest |
| Every PERFORMANCE REVIEW there can be, 36,000 of them | nothing is left out: 35,741 in letters of the old size, 139 one size smaller, 120 two sizes smaller |
| Chromium | every place above looked at before and after, also with LARGE TEXT and HIGH CONTRAST, and a message on 32 more pages |
| The one-file build in Chromium | starts, a hole played to its end and on to the next, nothing in the console |

### Known limits

- Not tried on a real phone, in Safari or in Firefox.
- One message of 607 ends with three dots in the strip: the last note of the Architect (297 letters), when it
  comes along through a pause. The whole of it stands on the card of a hole and under WHAT WAS SAID.
- On REPO DISCOVERY a name of 200 letters or more ends with three dots.
- THE VERDICT shortens the list of allies or enemies when there are nine or more, and THE LEDGER SPEAKS puts
  the same names on one line in small letters, of 7 to 13. Both were so before.
- The name over the rival's ball can still lie on other words. In 3 of 209 shots it was the distance at the
  ring, until the player turns or swings; with LARGE TEXT, in one, ARROWS RUN DOWNHILL beside the green. Both
  were so before.
- A single letter or digit may stand out less than 3 to 1: the small numbers on the whiteboard of tic-tac-toe
  (1.6), and two of the initials that stand for a face at the JOB FAIR (2.9 and 2.3).
- The checks work out where every letter stands, but do not see the picture. That was looked at in Chromium.
  They have no graphics card either, so they see the course from above, and not in 3D as nearly everybody
  does. They notice a sentence that ends too early without a sign only if it has five words or more.

## ACCESSIBILITY SETTINGS (2026-12-25, measured again 2026-12-28)

The plan asks for text that can be read at 150 %, a set of colours with high contrast, a swing with
one button held down, and minigames that can be made easier and skipped. The pass below left all four
open. They are five more rows under SETTINGS now, saved with the others.

### What changed

- **LARGE TEXT.** Everything is drawn half as large again. The picture keeps its 750 by 560, so a page
  that no longer fits becomes one column that scrolls, between a head and a foot that stand still: by
  wheel, finger, arrows, PAGE UP and PAGE DOWN, HOME and END, or the buttons UP and DOWN in the foot, and
  TAB brings what it marks into sight. On the course each part of the numbers grows out of its own corner,
  and the middle has room for one thing at a time: what has just happened goes first, then the hint.
  A cabinet fills the screen; what stands around it otherwise (the rules, what is at stake) is a page
  before the game, and the game waits for START.
- **HIGH CONTRAST.** Letters are bright and solid on black, or black on a bright button; edges can be seen,
  and nothing shines through a box. Every text stands out at least 7 to 1. It is done in one place
  (`render/draw.js`), so a new page gets it by itself; only five cabinets have colours of their own for it.
  The picture of the course stays as it is; words on it have a black rim. Whoever has asked the whole
  computer for more contrast gets it from the first start.
- **HOLD TO SWING.** Pressing starts the swing, letting go hits the ball: with SPACE, ENTER, the mouse or
  a finger. Like STEADY SWING it takes away the press for the timing. Too short a touch hits nothing and
  costs nothing, and neither does a finger that is taken away or a window that loses the keyboard in
  the middle of it. STEADY SWING stays as it was, with two presses.
- **MINI-GAMES: easy, normal or hard,** everywhere a cabinet stands. Each game changes by its own means:
  speed, the length of a paddle, the width of a gap, how long the cards are shown, how well the other side
  plays; and what a point is worth. NORMAL plays as before. Every level keeps its own best scores.
- **SKIP.** Every warm-up and every review in mid-air has a button for it (ESCAPE as well), and it changes
  nothing: no metre more or less, no strike. With SKIP MINI-GAMES none comes at all; the arcade and the
  training camp stay.
- **Without the font of the game.** It comes over the network. Where it does not arrive, the browser takes
  a font with wider letters, and words lay on each other or ran out of their boxes, before this pass as
  well: in 55 of the 88 states below with Consolas, in 71 with Courier New. Such a font is drawn smaller
  now, by as much as its letters are too wide (`measureFonts` in `ui/kit.js`), so every word keeps its
  place. As soon as the real one arrives, however late, it is drawn at its full size.
- **The rest stays.** SETTINGS has two columns, WALK AWAY and WAIVE REVIEW are called SKIP, and a button
  in the middle of a page is no longer lit before a mouse has moved. At the JOB FAIR one line that was cut
  off is whole, and a very long folder name no longer runs out of its card. A finger that is not quite
  steady taps, and no longer moves a page that scrolls as well. With the font of the game nothing else
  looks different at the usual settings. A save from before loads as it was.
- **For whoever adds a page.** A page says once where a text stands at the usual size (`UI.line`, `UI.text`,
  `UI.at`, `UI.foot` in `ui/kit.js`); with LARGE TEXT the column places it. `tests/pages.mjs` holds two lists
  that `verify-stub.mjs` goes through: the pages, and the lines, letters and jokes of which a page shows
  one at a time. What is new belongs in them.

### Measured

| Check | Result |
|---|---|
| `node verify-stub.mjs` | ALL CHECKS PASSED (45, ten of them new), 10 runs out of 10 |
| `node tests/golf.mjs` | ALL 13 GOLF CHECKS PASSED |
| 47 faults put in on purpose, one at a time | all 47 are caught by the new checks |
| 88 states of the pages, at both sizes and with HIGH CONTRAST: 16,645 texts, looked at by a script | with LARGE TEXT none cut off, covered, wider than its box or on another one, the smallest letters of every page half as large again, and every button can be scrolled to; with HIGH CONTRAST none below 7 to 1 |
| 1,400 lines, letters, pitches, jokes, names and clocks of which a page shows one at a time, each put on its page with LARGE TEXT and HIGH CONTRAST | none cut off, covered, wider than its box or on another text, and none below 7 to 1 |
| A whole game in each of the nine cabinets with HIGH CONTRAST, watched at both sizes: 524 different texts | none below 7 to 1 |
| The 88 states at both sizes without the font of the game and without a single picture: 17,052 words | each stands where it stands otherwise, and none needs more room |
| The same 88 states at the usual size, against the version before | 77 are drawn exactly the same. The other 11 are meant: SETTINGS (2), the word SKIP (4), the job fair (2: the line that was cut off, and the same picture in another order) and HOLD TO SWING, switched on (3) |
| The same 1,400 things at the usual settings, against the version before | 1,367 are drawn exactly the same. The other 33 stand on the new SETTINGS (24) and at the job fair (9) |
| Players that press at random: keys, buttons, fingers, the wheel, settings switched in the middle, several keys within one picture; 109,500 presses | no error and nothing stuck; in 53,313 pictures with LARGE TEXT no text is cut off or covered that is not meant to be (a card that turns, the band over a finished game) |
| Chromium, with a real mouse and real keys, and with finger events made by a script | every page looked at, at 100 % and at 150 %, and with HIGH CONTRAST 51 of the 88 states at 100 % and all of them at 150 %. Shots held and let go by key, mouse and finger; long pages scrolled by wheel, button, key, TAB and finger. Six of the pages also without the font of the game |
| The one-file build in Chromium | starts, a whole hole played with one press a shot, all five settings still there after a reload, nothing in the console |
| 16 holes with HOLD TO SWING, simulated | 41 strokes with 41 presses |
| Simulated players in the nine cabinets, 12 to 240 games on each level, mean score easy / normal / hard | pong 93 / 79 / 60, breakout 89 / 78 / 65, catch 96 / 66 / 53, flappy 81 / 53 / 40, memory 99 / 75 / 68, rock-paper-scissors 78 / 72 / 67, tetris 93 / 75 / 63, tic-tac-toe 73 / 60 / 51, 2048 75 / 53 / 43 |
| Cost of a frame, the version before and this one in turn, the picture 1239 by 925, only the game's own code | menu 0.4 and 0.4 ms, at the ball 2.6 and 2.4 ms, in flight 2.3 and 2.2 ms, a cabinet 1.7 and 1.7 ms: no difference beyond the noise. With LARGE TEXT and HIGH CONTRAST on, a page full of words takes 2.9 ms instead of 0.8 ms until the graphics card is through as well, of the 16.7 ms a frame has |

### Known limits

- Not tried on a real phone, in Safari or in Firefox.
- How hard the levels are was measured with simulated players, not with people.
- LARGE TEXT knows one size. 16 titles and labels that were large already grow by less than half.
- HIGH CONTRAST changes words, buttons, boxes and cabinets, not the picture of the course.
- A message over a ball in the air is shortened when it is long, at every size. The whole of it stands
  under WHAT WAS SAID.
- At the usual size some long lines were still shortened or ran out of their place after this pass, the
  distance at the ring and the name over the rival's ball lay on the words after a shot, and in the usual
  colours two titles of the verdict could hardly be read. That is repaired (above).
- In the usual colours the small numbers on the whiteboard of tic-tac-toe are pale, as before this pass.
  With HIGH CONTRAST they are clear.
- CALM MOTION stops the shaking, the fly-over and the blinking, but the word for a score still comes in
  large and shrinks to its size, as before this pass.
- Two tabs of the game at once: the one that saves last wins, also for settings and best scores. That was
  so before this pass.
- There are no words for a screen reader: the game is one picture, and nothing in it is told in any other
  way.
- No filter for colour blindness was used, and ESLint was not run on this pass.

## REAL GOLF PASS (2026-12-23) — v6

The sections further down describe the build as it was before this pass. Where they speak of one
`main.js` of 11,000 lines, of the old swing, or of line numbers, they are history.

### Why

The golf could not be played. Measured on the build before this pass, with simulated players:

| Check on the old build | Result |
|---|---|
| 74 runs of 5 minutes, about 11,900 swings | 0 holes finished |
| A straight shot at every power level, worlds 1, 4 and 8 | 0 of 51 go in; the nearest miss is 100–130 px, the hole takes 48 px |
| Every pair of power and accuracy, world 1 | 0 of 676 go in at boost ×1 and ×1.15 |

### What changed

- **Golf, written anew** (`src/golf/`). A ball that flies, bounces, spins back and rolls in metres and
  seconds (`flight.js`); 34 designed holes in 8 worlds and endless bonus holes, grown from a seed
  (`course.js`); the rules of a round without any drawing in them (`round.js`); a three-press swing
  meter, eight clubs, wind, lies, slopes, sand, water, out of bounds, greens that break, a line that
  shows where the ball will go, and one rival a world. The course is drawn in WebGL (`view.js`) and from
  above when there is no WebGL (`flat.js`). Sounds are made of numbers (`sounds.js`), no sound files.
- **Cabinets.** All nine minigame engines (twelve cabinets) rewritten on one contract
  (`minigames/cabinet.js`): a score of 65 is an ordinary player, 50 passes, at most 45 seconds, and every
  one can be left.
- **Screens.** One kit for buttons, sheets and text (`ui/kit.js`). Every choice says what it changes
  before it is made (read from the choice itself, so text and effect cannot disagree). Text sizes are
  readable. Mouse and touch reach everything, and so does the keyboard alone (see the pass of
  2026-12-24 below).
- **Structure.** `main.js` (70 lines) only wires and starts. The code is 62 classic scripts by topic,
  the largest 729 lines. `tools/one-file.mjs` joins them into one `main.js` for hosts that want one.
- **Money.** Purses, funding rounds and rival skills were tuned over whole simulated runs. Purses now
  grow slowly (1,500 to 7,000 a hole), so the shop, the job fair and the burn rate matter from the first
  hole to the bell. When a number is missing for the next world, one of the three strategies on offer
  always helps with it.
- **Saves.** Version 5, under names of their own (`skydisorder_v6_run` and `skydisorder_v6_meta`). The first
  start takes over what the old game had saved and leaves that as it was.
- **Names.** In everything a player reads, real names of companies, people and places were replaced
  by the fiction's own (Vastcart, Quillhaven, Forgeharvest and so on). Internal ids such as
  `bentonville_chad` and picture file names keep their old spelling, because saved runs refer to them.

### Bugs found by playing and by simulation, fixed

- After every fifth hole the board meets. It was called while the last putt was still being cheered,
  and the course then stood still for ever. Found by the first whole simulated run; `verify-stub.mjs`
  now plays six holes in a row to keep it fixed.
- The mark on the meter stood at full power for a five-foot putt: the search took a ball that dropped
  into the cup for one that came up short.
- The door to the next world compared cash with a funding round that had not been counted yet.
- Preparing a hole froze the picture for up to 1.7 s. It is now done in pieces with a loading bar, and
  shaders compile in the background: the longest frame is 0.3 s, a hole is ready in about 1 s.
- The crowd's groan (65 Hz) and two other sounds could not be heard on small speakers.

### Review and gap pass (2026-12-24)

Fifteen findings of the review on the pull request were fixed, later eleven more that had been
overlooked at first, and one on the newest changes (marked *later* below). Beyond the review, the build
was held against what the plan and the audit ask of it, and these gaps were closed:

- **Reading.** Nobody talks into an aim or a swing. A line over a flying ball is two lines at most and
  five seconds, a click puts it away, and the last 80 lines can be read again under SETTINGS, WHAT WAS
  SAID. SLOW READING, a new setting, doubles the time of every line. *Later:* over the course it gave
  eight seconds instead of ten, and on a page with more lines waiting nothing at all. The lines on the
  card after a hole were missing under WHAT WAS SAID, and the page promised every line since the start.
  So was the reason when a run ended between two holes, where there is no card.
- **The keyboard alone.** TAB and SHIFT+TAB walk over everything a page offers, ENTER or SPACE presses
  what is marked, and a white ring shows it. The menu keeps its arrows, the course and the cabinets
  their own keys, and while a cabinet runs nothing behind it can be pressed. LOCK IT IN has the key L.
  A second ENTER does not hire, bench or let go the next one who moved up; TAB goes on from there.
  *Later:* at the cabinets TAB and the arrow keys make one choice. ENTER used to start the cabinet
  that TAB had marked, although PLAY stood on another.
- **CALM MOTION** now also covers the crashed drone (it does not blink; without the setting it blinks
  less than three times a second) and the party at the hole (half the paper, at most two rockets, well
  apart). *Later:* the outline around the button to press next holds still as well.
- **Saving.** When the browser will not store anything (storage full or blocked) the game says so, once
  as a line and for as long as it lasts on the pause and settings pages, instead of losing the run
  without a word. *Later:* the run stood under the old game's name, in a shorter form. After a step back
  to the old build, 16 things in its shop had no name and no price. The run has a name of its own now,
  and the old game finds its save as it left it.
- **Sound.** The tune stops while the page is out of sight and does not come back as a burst of notes.
  *Later:* also when the page is gone again before the browser has woken the sound; it played on.
- **Letters.** Both fonts drew "fi", "fl" and "ff" as one letter in one cell. They are kept apart now.
- **Small things.** Two quarterly reviews shared one id. Four lines of the commentator called the
  player "he". The name of a screen that does not exist (the CAMP tile of an older build) led to a
  course nobody could leave; it leads to the menu now. The arcade counts its cabinets instead of
  naming a number. *Later:* the page about the firm called its two bars green and blue, although the
  first changes its colour. It says upper and lower now. The README counted one script too many, and three
  colours stood in the code twice.
- **A check that could not fail.** *Later:* the check of a bet took either balance for right. It now
  settles who wins and expects the money only then.

### Measured

| Check | Result |
|---|---|
| `node verify-stub.mjs` | ALL CHECKS PASSED (35); 24 runs without a failure |
| `node tests/golf.mjs` | ALL 13 GOLF CHECKS PASSED |
| 46 faults put in on purpose, one at a time | 45 are caught by `verify-stub.mjs`; the other one (the wiring of the TAB key) only by the browser check below |
| Shared-scope check of the 62 scripts (same name in two files, use before load) | 0 problems |
| ESLint, recommended rules (unused parameters and `catch` names allowed), on the joined script | 0 errors, 0 warnings |
| Browser smoke test on the one-file build | boot and 15 of 15 screens, 0 errors |
| Real keys and a real mouse in Chromium: settings, the page of what was said, TAB on the bench, the training page and the world map, a second ENTER on the bench and at the job fair, TAB and the arrow keys at the cabinets, a drill started and left, messages while aiming, in flight and on the card, a refused save, sound behind a hidden page | 48 of 48. The version before the later fixes fails 6 of them |
| A whole hole in a real browser: desktop with a GPU and with software drawing, phone sideways (touch only), phone upright, without WebGL; then every visitor's page, both endings and the cabinets | played to the result each time, 0 page errors (played again after this pass) |
| Simulated people, 14 rounds on every hole, strokes to par a hole | first-timer +0.51, casual −0.03, regular −0.54, expert −1.03 |
| 40 whole simulated runs, tee to bell (10 for each kind of player) | all 40 reach the IPO, after 36 (expert) to 39 (first-timer) holes on average; 0 errors. Before the review fixes: 39 of 40, one first-timer out on strikes |
| Cost of a frame on a laptop GPU (update and draw, mean of two runs) | menu 0.8 ms, at the ball 1.9 ms, in flight 1.5 ms, a cabinet 1.0 ms. The version before this pass, measured in turn with it: 1.0, 2.6, 1.8 and 1.2 ms, so nothing became slower. With the processor slowed to a quarter: 6 ms, 12 to 16 ms, 14 to 16 ms and 8 to 9 ms, of the 16.7 ms a frame has |
| A save written by the old game | loads with all 21 compared values the same; a cut-off file starts clean. The old game, started again afterwards, finds its save as it was |

### Known limits

- Not played on a real phone, in Safari or in Firefox: all browser checks ran in Chromium.
- The sounds were checked as numbers (none clips or is silent), not by ear.
- Larger text, a high-contrast set of colours and a swing with one button held down were open after this
  pass. They came with the accessibility settings (above).
- Factions are told apart by their names; their colour is only a patch beside the name. This was read
  in the code, not checked with a colour-blindness filter.
- The ESLint configuration and the browser test scripts are not part of this repository.
- The simulated players never shop or hire, so the money they end with says little about a real run.
- The audit script that reads the joined file reports three "duplicate functions" and two "missing
  assets". They are functions inside different closures and file names built from a template; the
  scope-aware check and the browser runs find neither.

## PLAYTEST-FEEDBACK PASS (2026-07-04) — post-handoff polish, bugfix, humor

Max played the build and filed notes; this pass addresses them surgically. All
edits are tagged in source with `// USER-PLAYTEST-FIX`, `// HUMOR-SHARPEN`,
`// UI-POLISH`, or `// JUICE`. Frozen PascalCase faction keys untouched; no new
systems invented; tone guardrails held (punch up, fiction only).

### Critical UI / layering fixes
- **Footnote Ledger**: the scrolling entries were drawn UNDER the "currently
  open / latest entry" preview box — `headerH` was 72 while the preview extends
  to `PY+152`. Raised `headerH` to 162 and `footerH` to 52 so nothing overlaps.
  Button row raised clear of the panel edge; the ESC hint recolored from
  near-black `#5a4a1a` to readable gold, in its own strip below the buttons.
- **Credits**: long lines are now word-wrapped inside the panel borders, and
  the crawl is a seamless repeating loop (wrap-around draw over the true
  content height) instead of the old jump-cut modulo-980 "lazy refresh."
- **Marketplace**: cash readout is right-aligned at the panel edge — big
  balances no longer clip. Powerup catalog doubled from 4 to 8 (Mulligan Memo,
  Lobbyist Umbrella, PR Blast, Shredder Hour), with save-merge so older saves
  see the full roster.
- **Watch Mode**: the sim ball was drawn at `260 + ballY` (y≈580) — below the
  field, in the void. The field is now self-contained: fixed tee, fixed flag
  aligned to the field's own ground line, ball arcs tee→flag with a turf
  shadow. Back button raised inside the panel; landing burst added; commentary
  drawn from a pool instead of two fixed lines.
- **Minigame Arcade**: PLAY SELECTED / END GAME / BACK were stacked on the same
  centered coordinates (BACK was literally unreachable in two phases). Buttons
  are now laid out per phase: select = TRAINING CAMP / PLAY / BACK side by
  side; play = END GAME only; results = PLAY AGAIN + BACK. The grid now lists
  12 cabinets — the 9 base games plus the three GP-8 reskins with a ★ cue.
- **Job Fair**: the "glitching grey text" was `getJobOfferLine()` re-rolling a
  random voice line EVERY FRAME — lines are now cached per offer. Fair expanded
  to 9 offers in a 3×3 grid with mouse-wheel / arrow-key scrolling, scrollbar,
  and scroll-aware hitboxes. Cash right-aligned.
- **Main Menu**: the Architect Desk card overlapped the right button column and
  panel edge. Menu narrowed/shifted (now an exact 2×6 grid) and the desk card
  slightly shrunk — no more collisions.
- **Settings**: the caddy section now explains itself ("the voice that
  critiques every swing from the HUD ticker"), shows a live sample line from
  the selected caddy, and hitboxes track the reflowed layout.

### Structure
- **Training Camp merged into the Arcade** ("Trading/Camp and Arcade are the
  same thing"): one menu entry (`🎮 ARCADE & CAMP`), camp reachable from the
  arcade select screen, BACK/ESC from camp returns to the arcade. Menu is now
  an even 2 × 6 grid.
- **World Map boardroom strategy** rendered empty from the menu because offers
  were only generated at run start — now lazily populated.

### Gameplay feel
- **The golfer no longer flies with the ball**: sprite is anchored to the swing
  spot (`st.golferX/Y`) instead of the airborne ball position.
- Mulligan Memo (miss costs no strike) and Lobbyist Umbrella (cancels wind)
  wired into `landBall()` / `applySwing()`.

### Music + juice
- **Procedural music**: "The Quillhaven Court Minstrel" — a buildless WebAudio
  chiptune loop (minor-key arpeggio over a civic drone), starts on first
  gesture, respects the MUSIC toggle live, routed through its own gain node.
  To swap in real audio later, replace `musicTick()` scheduling with a looping
  `AudioBufferSourceNode` through `MUSIC.gain` (hook point documented in code).
- Ball flight now has a sparkle trail plus occasional drifting emojis; cleared
  holes spawn an emoji fountain scaled by quality; watch-mode landings burst.

### Humor sharpening (short-form only, guardrails held)
- Third, meaner line added to every minigame QUIP pool.
- New `MISS_STINGERS` pool — announcer roasts the narrative, never the player.
- GP-8 variant reward popups sharpened (they were "still relatively polite").
- Watch-mode commentary pools, five new marquee lines, five new timer clocks.
- **The satirical NWA name**: the region is now officially
  **"The Ozark Ambition Corridor™"** — on the title screen, the marquee, and
  the Job Fair. The one stray literal "Northwest Arkansas" string in the Job
  Fair UI was replaced with it (canon rule: fiction only).

### Verification
- `node --check` clean; new `verify-stub.mjs` harness executes the game under a
  DOM/canvas/WebAudio stub: loads with zero exceptions, draws every menu screen,
  ticks 300 frames idle + 300 frames in-run, confirms the watch ball never
  leaves the field, the fair scrolls to row 3, 12 menu items, 8 powerups,
  12 arcade cabinets, stable job-offer lines, and the 11 frozen faction keys.
  **13/13 checks pass.**

### Honest flags for Rosebud-side work
- Music is procedural by design; if you want composed tracks, add audio assets
  in Rosebud and hook them at `MUSIC.gain` (see code comment).
- Emoji glyph coverage varies by platform font; Rosebud's browser runtime
  should render them, but eyeball the new floating emojis on-device.
- Play-feel items (variant spawn rate, faction delta sizes, mobile hit targets)
  remain playtest verdicts, unchanged from the prior report.

---

## IMPLEMENTATION PHASE COMPLETE

**Status: CLOSED.** Across all turns this build delivered: the full Phase 4 spec systems
(11 frozen factions, 50 bureaucracy events, 34 pitches, 36 reviews, 12 pivots, 25 spoons,
60 footnotes, 19 endgame identities, 7 dialogue pools, 15 conversation pairs); the GP-8
minigame reskins (`tax_shelter_tetris`, `stealth_mode`, `pivot_roulette`) built on
`MINIGAME_VARIANTS_CONFIG` with variant-aware flavor; unique faction-standing consequences
on variant resolve (`applyVariantFactionReward`, idempotent, five wiring sites, frozen keys
only); playtest-readiness polish (single tunable `VARIANT_SPAWN_CHANCE`, first-spawn
announcement, popup-color edge fix); and a final close-out pass (flow documentation, run
reset of the announce flag, sharper announcer line, Ledger-overlay flavor notes, and a ★
reskin cue on the minigame title). No new pools or systems were invented — additions were
surgical and tagged. This is maximum practical completion before real human sessions.

---

## VERDICT

**Implementation complete — ready for human playtest and iteration.**

The one genuinely missing mechanic — unique faction-standing consequences when a
GP-8 minigame *variant* resolves — is **implemented, wired into all five resolve
sites, idempotent, tone-checked, and CLOSED / COMPLETE.** A small playtest-readiness
polish pass has also landed (single tunable spawn constant + first-spawn variant
announcement). Static validation passes with zero blocking diagnostics; a fresh
preview boots with zero console/runtime errors.

Important correction to the prior narration: the earlier chat referenced
`MINIGAME_RESKINS` / `applyMinigameReskin` / `applyReskinOutcome`. **Those symbols do
not exist in the real `main.js`.** The variant system is actually built on
`MINIGAME_VARIANTS_CONFIG` (supplies depts/pairs/choices to the shared builders) plus
the variant-aware `pickFlavor(...variant || ...id)`. This build therefore added a
fresh, self-contained reward module rather than wiring into a function that was never
there.

---

## RUNTIME CENSUS (post-fix, counted from source)

| System | Required | Found | Status |
|---|---|---|---|
| Factions (frozen PascalCase keys) | 11 | 11 | ✅ exact keys |
| Bureaucracy events | 50 | 50 | ✅ |
| Pitch scenarios (`branches`/`outcomes`) | 34 | 34 | ✅ |
| Quarterly reviews (`karenLine`) | 36 | 36 | ✅ |
| Pivot options | 12 | 12 | ✅ |
| Ceremonial spoons (`spoon_*`) | 25 | 25 | ✅ |
| Architect footnotes | 60 | 60 | ✅ |
| Endgame identities (`match()`) | 19 | 19 | ✅ |
| Dialogue pools (characters) | 7 | 7 | ✅ six-key contract, ≥30 lines each, 1 Williams beat |
| Cross-character conversation pairs | 15 | 15 | ✅ `CHARACTER_CONVERSATIONS_BY_PAIR` |

**Frozen key discipline:** `adjustStanding()` guards with
`hasOwnProperty(st.ledger, faction)` and never mutates `st.ledger` directly; all new
reward deltas use the 11 frozen keys only. No camelCase / pluralized / invented keys
introduced.

**Load / loop:** `validate_project` (browser-esm) — pass, 0 blocking, 18 advisory.
`check_runtime` (restart) — 0 log / 0 warn / 0 error, no exceptions.

---

## NEW MECHANIC — VARIANT FACTION REWARDS (this next step)

All insertion sites are tagged for surgical removal with
`// GP-8-EXT / NEXT-STEP-FACTION-REWARDS`.

**Module** (added directly above `applyMinigameModifier`):
- `VARIANT_STANDING_REWARDS` — per-variant win/loss (and hype/grounded) branches.
- `PIVOT_ROULETTE_HYPE_IDS` — `Set(['rock','paper'])` = AI DIRT / CRYPTO (hype);
  `scissors` = SAAS (grounded).
- `applyVariantFactionReward(mini, won)` — idempotent via `mini._variantRewardApplied`;
  reads `mini.variant`; routes deltas through `adjustStanding()` and stat nudges through
  `applyStatChange()`; shows one short themed popup. No-op for the 9 base games.

**Reward design (punch-up, canon-faithful):**
- `tax_shelter_tetris` (Sir Wastrel) — Win: `CommitteeUnnecessarySynergy +5`,
  `PredictiveCompliance +4`, `auditRisk −4`. Loss: `PredictiveCompliance −6`, `auditRisk +6`.
- `stealth_mode` (Brother Idleworth) — Win (perfect fakery): `MigratoryFounders +3`,
  `NativeHollows −2`. Loss (answered honestly): `NativeHollows +7`. Failing the LARP
  honestly is mechanically more respectable than flawless evasion.
- `pivot_roulette` (Pivot Addict) — branches on the *last chosen narrative*, not score:
  hype pick (AI DIRT / CRYPTO) → `CursorSpectacles +4`, `MigratoryFounders +3`,
  `NativeHollows −3`; grounded pick (SAAS) → `NativeHollows +5`, `CursorSpectacles −2`.

**Wiring (5 call sites, all tagged):**
1. `finishPregate()` — after the pregate flavor popup.
2. `endChaos()` — after the chaos flavor popup.
3. `updateTraining()` — after flavor lookup, before `cleanupMini`.
4. `updateArcade()` — arcade auto-timeout resolve.
5. `clickArcade()` — arcade manual "END GAME" resolve.

Sites 4 and 5 can both fire on one arcade instance; the `_variantRewardApplied` guard
ensures the reward lands exactly once.

**RPS support (1 tagged line):** `buildRps` now records
`this._lastPivotChoiceId = choices[i].id` on each pick, so `pivot_roulette` can read the
narrative the player actually committed to.

**Status: CLOSED / COMPLETE.** Reviewed this pass — config, guard, five wiring sites,
and RPS narrative capture all verified correct against source.

---

## POLISH PASS (playtest-readiness — tagged `// GP-8-EXT / POLISH`)

1. **Tunable variant spawn chance.** Added `const VARIANT_SPAWN_CHANCE = 0.35;` near the
   top of `main.js` (just below the variant theme block, ~line 174), alongside
   `GP8_VARIANT_IDS` and a one-shot `_variantAnnouncedOnce` flag. Wired into `chooseGame()`
   (~line 6248): when the pool hands back a GP-8 variant, it only actually serves the
   reskin at `VARIANT_SPAWN_CHANCE`, otherwise it degrades to the plain base game via
   `MINIGAME_ALIAS`. The frequency is now a single number to change post-playtest — no
   hunting through pool tables.
2. **First-spawn announcement.** The first time a variant genuinely spawns in a session,
   `chooseGame()` fires one gold announcer popup so the player immediately registers
   they're in a reskinned minigame. One sentence, existing announcer style, punch-up tone.
   (Final wording — see close-out below.)
3. **Edge-case fix (popup color).** `applyVariantFactionReward` now tracks a `positive`
   flag (~line 7518) so the reward popup color matches the actual branch. Previously
   `pivot_roulette` (which branches on narrative, not win/loss) could show a color keyed
   off `won` that contradicted the hype/grounded branch chosen. Standings/stats logic
   unchanged — cosmetic correctness only.

---

## FINAL CLOSE-OUT PASS (tagged `// GP-8-EXT / FINAL`)

- **Robustness confirmed.** `applyVariantFactionReward` is fully guarded: no-op on missing
  `mini`, on unknown/base variant (`!cfg`), on a missing branch (`!branch`), and after the
  idempotency guard (`_variantRewardApplied`).
- **Flag lifecycle documented + reset.** `_variantRewardApplied` and `_lastPivotChoiceId`
  live on the per-spawn minigame instance (rebuilt by `createMinigameInstance` every hole),
  so they reset automatically and need no clearing. The only session-global flag,
  `_variantAnnouncedOnce`, is now explicitly reset in `startNewRun()` so each fresh run
  re-announces the first reskin. A maintainer flow comment sits above `VARIANT_SPAWN_CHANCE`.
- **Sharper announcer line.** First-spawn popup upgraded to
  `"⚠ A REBRAND is upon thee — same toil, freshly monetised."` — one short mock-archaic,
  punch-up sentence through the existing `addPopup` system.
- **Ledger-overlay flavor notes.** On a variant reward, the biggest standing swing now also
  pushes a short themed note into `st.ledgerPopups` (`VARIANT_LEDGER_NOTES.rise/fall`), so
  the consequence is visible in the Ledger overlay, not just the field popup.
- **★ reskin cue.** New `miniDisplayLabel(mini, fallback)` prefixes the variant label with
  `★` on the pre-gate / chaos / training / arcade minigame title when a reskin is active;
  base games show their plain title unchanged.

---

## POST-PLAYTEST TUNING ITEMS (require a real Rosebud playtest)

- **Minigame balance:** delta sizes (±4–7) feel right on paper against the ±1–15
  guidance, but only live play across a full run confirms they don't over/under-swing the
  Ledger.
- **35% variant spawn feel:** frequency and pacing of variants surfacing after hole 3 is
  untested for feel in a real session.
- **Mobile ergonomics:** touch resolve paths route through the same handlers, but small
  minigame hit-targets on phones are unverified on-device.
- **Full tone consistency across 200+ entries:** I sampled ~20 lines (new reward copy +
  neighbors) against the guardrails and found no punch-down, no real names, no key drift.
  A complete line-by-line audit of every pool was not performed.
- **Screenshots:** runtime screenshot capture timed out; load-health is confirmed via
  console/exception diagnostics, not a visual frame.
- **Variant announcement + tunable spawn chance added for easier post-playtest adjustment.**

---

## READY FOR HUMAN PLAYTEST

The code side of the requested work is done and honest about its edges. What remains is
**real play across multiple holes/runs**, to gather concrete feel on:
- how the new ±4–7 faction deltas land in practice;
- whether the 35% variant rate feels right or wants tuning (now a one-line change);
- mobile hit-targets on the minigames;
- overall pacing and tone consistency in actual sessions.

Not claiming "finished" or "perfectly balanced" — those are playtest verdicts, not code
verdicts. This build is stable, wired, and ready for a human to sit down and play.

---

## CHARLIE MIKE

Implementation chapter is **CLOSED**. Census verified against source, the variant faction
mechanic implemented surgically and idempotently, playtest-readiness polish and the final
close-out pass (robustness review, flag reset, sharper announcer, Ledger notes, ★ cue) all
landed and tagged, frozen keys honored, tone contract held on all new copy, validation and
fresh-boot both clean (0 blocking / 18 advisory unchanged / 0 runtime errors). Not claiming
perfect balance or 100% completion — those are verdicts only real sessions can give. The
project is hereby handed to the human for playtest and iteration. The next chapter belongs
to the player, not the compiler. 🦞
