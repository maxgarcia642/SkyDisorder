# Third-party notices

SkyDisorder's game in `rosebud/` ships no library: every script in `src/` was written for it. Three files
contain code or numbers taken from open-source projects, all under the MIT licence. They are listed here
with their copyright lines, and the licence text follows once at the end.

| File | Taken from | What |
|---|---|---|
| `src/golf/flight.js` | Open-Birdie | The model of the ball: lift and drag against spin, the bounce, spin-back, rolling on a slope, falling into the cup. Rewritten in JavaScript for this game's units and holes. |
| `src/golf/flight.js` | golf-ball-flight-sim | Launch speed, launch angle and spin of each club. |
| `src/golf/course.js` | simplex-noise.js | The 2D noise that grows the hills (`noise`), shortened. |
| `src/golf/sounds.js` | ZzFX | The sample builder (`zzfxSamples`). The maths is unchanged; its own AudioContext and its randomness were taken out. |

## Open-Birdie

https://github.com/jordan-shilts/Open-Birdie

Copyright (c) 2026 Rooj Rin

## golf-ball-flight-sim

https://github.com/jerrydavis24/golf-ball-flight-sim

Copyright (c) 2026 Jerry Davis

## simplex-noise.js

https://github.com/jwagner/simplex-noise.js

Copyright (c) 2018 Jonas Wagner

## ZzFX

https://github.com/KilledByAPixel/ZzFX

Copyright (c) 2019 Frank Force

## The MIT licence

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Read for ideas, nothing copied

MainLoop.js (Isaac Sukin), Canvas-Txt (Geon George), tween.js, LittleJS (Frank Force) and ZzFXM (Keith Clark)
were read while the loop, the text layout, the easing and the sounds were written. No code of theirs is in
this repository.

## Loaded from the network when the page opens

| What | From | Licence |
|---|---|---|
| Press Start 2P, VT323 (fonts) | Google Fonts | SIL Open Font License 1.1 |

Without a network the game falls back to the browser's monospace font and still plays.
