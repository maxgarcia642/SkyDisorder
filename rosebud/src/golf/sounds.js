/**
 * SkyDisorder golf — sounds made of numbers: the crack of a drive, sand, water, the cup, the crowd. No sound files.
 */

/*

ZzFX - Zuper Zmall Zound Zynth v1.4.1 by Frank Force
https://github.com/KilledByAPixel/ZzFX

Only the sample builder is here, as a plain function: the original also makes an AudioContext of its
own as soon as it is loaded, and the game already has one. The maths is unchanged; "randomness" was
taken out, so a sound is the same every time.

  ZzFX MIT License

  Copyright (c) 2019 - Frank Force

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

*/

/** → Float32Array, one channel. Times are in seconds, frequencies in Hz. */
function zzfxSamples(sampleRate, {
  volume = 1, frequency = 220, attack = 0, sustain = 0, release = .1, shape = 0, shapeCurve = 1,
  slide = 0, deltaSlide = 0, pitchJump = 0, pitchJumpTime = 0, repeatTime = 0, noise = 0, modulation = 0,
  bitCrush = 0, delay = 0, sustainVolume = 1, decay = 0, tremolo = 0, filter = 0
} = {}) {
  // init parameters
  let PI2 = Math.PI * 2,
    abs = Math.abs,
    sign = v => v < 0 ? -1 : 1,
    startSlide = slide *= 500 * PI2 / sampleRate / sampleRate,
    startFrequency = frequency *= PI2 / sampleRate,
    modOffset = 0, // modulation offset
    repeat = 0,    // repeat offset
    crush = 0,     // bit crush offset
    jump = 1,      // pitch jump timer
    length,        // sample length
    b,             // sample buffer
    t = 0,         // sample time
    i = 0,         // sample index
    s = 0,         // sample value
    r = 1,         // noise seed
    f,             // wave frequency

    // biquad LP/HP filter
    quality = 2, w = PI2 * abs(filter) * 2 / sampleRate,
    cos = Math.cos(w), alpha = Math.sin(w) / 2 / quality,
    a0 = 1 + alpha, a1 = -2 * cos / a0, a2 = (1 - alpha) / a0,
    b0 = (1 + sign(filter) * cos) / 2 / a0,
    b1 = -(sign(filter) + cos) / a0, b2 = b0,
    x2 = 0, x1 = 0, y2 = 0, y1 = 0;

  // scale by sample rate
  const minAttack = 9; // prevent pop if attack is 0
  attack = attack * sampleRate || minAttack;
  decay *= sampleRate;
  sustain *= sampleRate;
  release *= sampleRate;
  delay *= sampleRate;
  deltaSlide *= 500 * PI2 / sampleRate ** 3;
  modulation *= PI2 / sampleRate;
  pitchJump *= PI2 / sampleRate;
  pitchJumpTime *= sampleRate;
  repeatTime = repeatTime * sampleRate | 0;

  // allocate the full sample buffer up front, much faster than growing an array
  length = attack + decay + sustain + release + delay | 0;
  b = new Float32Array(length > 0 ? length : 0);

  // generate waveform
  for (; i < length; b[i++] = s * volume) {                 // sample
    if (!(++crush % (bitCrush * 100 | 0))) {                // bit crush
      s = shape ? shape > 1 ? shape > 2 ? shape > 3 ? shape > 4 ? // wave shape
        (t / PI2 % 1 < shapeCurve / 2 ? 1 : -1) :           // 5 square duty
        Math.sin(t ** 3) :                                  // 4 noise
        Math.max(Math.min(Math.tan(t), 1), -1) :            // 3 tan
        1 - (2 * t / PI2 % 2 + 2) % 2 :                     // 2 saw
        1 - 4 * abs(Math.round(t / PI2) - t / PI2) :        // 1 triangle
        Math.sin(t);                                        // 0 sin

      s = (repeatTime ?
        1 - tremolo + tremolo * Math.sin(PI2 * i / repeatTime) // tremolo
        : 1) *
        (shape > 4 ? s : sign(s) * abs(s) ** shapeCurve) *  // shape curve
        (i < attack ? i / attack :                          // attack
          i < attack + decay ?                              // decay
            1 - ((i - attack) / decay) * (1 - sustainVolume) : // decay falloff
            i < attack + decay + sustain ?                  // sustain
              sustainVolume :                               // sustain volume
              i < length - delay ?                          // release
                (length - i - delay) / release *            // release falloff
                sustainVolume :                             // release volume
                0);                                         // post release

      s = delay ? s / 2 + (delay > i ? 0 :                  // delay
        (i < length - delay ? 1 : (length - i) / delay) *   // release delay
        b[i - delay | 0] / 2 / volume) : s;                 // sample delay

      if (filter)                                           // apply filter
        s = y1 = b2 * x2 + b1 * (x2 = x1) + b0 * (x1 = s) - a2 * y2 - a1 * (y2 = y1);
    }

    f = (frequency += slide += deltaSlide) *                // frequency
      Math.cos(modulation * modOffset++);                   // modulation
    t += f + f * noise * ((r = r * 48271 % 2147483647) / 2 ** 30 - 1); // noise, MINSTD random

    if (jump && ++jump > pitchJumpTime) {                   // pitch jump
      frequency += pitchJump;                               // apply pitch jump
      startFrequency += pitchJump;                          // also apply to start
      jump = 0;                                             // stop pitch jump time
    }

    if (repeatTime && !(++repeat % repeatTime)) {           // repeat
      frequency = startFrequency;                           // reset frequency
      slide = startSlide;                                   // reset slide
      jump ||= 1;                                           // reset pitch jump time
    }
  }

  return b; // return sample buffer
}

const GolfSound = (() => {
  /** Each sound is a few ZzFX layers; at: when a layer starts, in seconds. */
  const LAYERS = {
    tick:   [{ volume: 0.35, frequency: 1250, release: 0.018, shape: 1 }],
    drive:  [{ volume: 0.75, frequency: 1700, release: 0.035, shape: 4, noise: 2 }, { volume: 0.9, frequency: 210, release: 0.13, slide: -9 }, { volume: 0.25, frequency: 2900, release: 0.09, shape: 1, at: 0.002 }],
    iron:   [{ volume: 0.6, frequency: 2300, release: 0.025, shape: 4, noise: 2 }, { volume: 0.6, frequency: 330, release: 0.07, slide: -9 }],
    chip:   [{ volume: 0.4, frequency: 1500, release: 0.02, shape: 4, noise: 2 }, { volume: 0.4, frequency: 260, release: 0.05, slide: -7 }],
    putt:   [{ volume: 0.45, frequency: 980, release: 0.028, shape: 1 }, { volume: 0.4, frequency: 300, release: 0.035 }],
    sand:   [{ volume: 0.8, frequency: 700, attack: 0.008, sustain: 0.03, release: 0.2, shape: 4, noise: 6, filter: -1700 }, { volume: 0.4, frequency: 130, release: 0.08, slide: -4 }],
    thud:   [{ volume: 0.7, frequency: 130, release: 0.075, slide: -3 }, { volume: 0.4, frequency: 260, release: 0.045, slide: -4 }, { volume: 0.22, frequency: 900, release: 0.02, shape: 4, noise: 4, filter: -1500 }],
    leaves: [{ volume: 0.6, frequency: 1500, attack: 0.02, sustain: 0.05, release: 0.2, shape: 4, noise: 9, filter: 1800, repeatTime: 0.045, tremolo: 0.6 }],
    clang:  [{ volume: 0.55, frequency: 742, release: 0.5, shape: 1 }, { volume: 0.3, frequency: 1187, release: 0.38, shape: 1 }, { volume: 0.22, frequency: 1963, release: 0.22 }],
    splash: [{ volume: 0.9, frequency: 600, attack: 0.012, sustain: 0.07, release: 0.5, shape: 4, noise: 9, filter: -1900 }, { volume: 0.4, frequency: 190, release: 0.22, slide: 5, at: 0.09 }, { volume: 0.3, frequency: 260, release: 0.16, slide: 8, at: 0.2 }],
    lip:    [{ volume: 0.7, frequency: 1500, release: 0.035, shape: 1 }, { volume: 0.55, frequency: 1320, release: 0.035, shape: 1, at: 0.05 }],
    cup:    [{ volume: 0.6, frequency: 520, release: 0.045, shape: 1 }, { volume: 0.5, frequency: 470, release: 0.04, shape: 1, at: 0.075 }, { volume: 0.4, frequency: 540, release: 0.035, shape: 1, at: 0.13 }, { volume: 0.28, frequency: 500, release: 0.03, shape: 1, at: 0.17 }, { volume: 0.5, frequency: 150, release: 0.09, at: 0.01 }],
    sweet:  [{ volume: 0.3, frequency: 1318, release: 0.12, shape: 1 }, { volume: 0.26, frequency: 1976, release: 0.2, shape: 1, at: 0.06 }],
    good:   [[523, 0], [659, 0.1], [784, 0.2], [1047, 0.3]].map(([frequency, at]) => ({ volume: 0.34, frequency, sustain: 0.05, release: 0.22, shape: 1, at })),
    great:  [[523, 0], [659, 0.09], [784, 0.18], [1047, 0.27], [784, 0.38], [1047, 0.47], [1319, 0.56]].map(([frequency, at]) => ({ volume: 0.36, frequency, sustain: 0.08, release: 0.3, shape: 1, at })),
  };
  const made = new Map();

  function mix(rate, parts) {
    const built = parts.map(({ at = 0, gain = 1, samples, ...layer }) => ({ from: Math.round(at * rate), gain, samples: samples || zzfxSamples(rate, layer) }));
    const out = new Float32Array(Math.max(...built.map(p => p.from + p.samples.length)));
    for (const p of built) for (let i = 0; i < p.samples.length; i++) out[p.from + i] += p.samples[i] * p.gain;
    return out;
  }
  /** Many hands clapping, or many throats sighing: one short sound, over and over, a little different each time. */
  function crowd(rate, name) {
    let n = 7; const rnd = () => (n = n * 48271 % 2147483647) / 2147483647, parts = [];
    if (name === 'claps') {
      const claps = [1300, 1700, 2200, 1000].map(frequency => zzfxSamples(rate, { volume: 0.5, frequency, release: 0.022, shape: 4, noise: 3, filter: 700 }));
      for (let i = 0; i < 260; i++) { const at = Math.pow(rnd(), 1.5) * 2.3; parts.push({ at: at + 0.03, gain: (0.25 + 0.75 * rnd()) * (1 - at / 2.6) * 0.55, samples: claps[i % 4] }); }
    } else for (let i = 0; i < 9; i++) parts.push({ at: rnd() * 0.12, gain: 0.3, volume: 0.6, frequency: 240 + rnd() * 170, attack: 0.1, sustain: 0.2, release: 0.5, slide: -0.16 - rnd() * 0.12, shape: 1, shapeCurve: 0.8, modulation: 0.6 });
    return mix(rate, parts);
  }
  /** The finished samples of a sound; also what the tests look at. */
  function samples(name, rate) { return name === 'claps' || name === 'groan' ? crowd(rate, name) : LAYERS[name] ? mix(rate, LAYERS[name]) : null; }

  function play(name, { volume = 1, rate = 1, delay = 0 } = {}) {
    if (!AC || !st.settings.sfx || AC.state !== 'running' || !AC.createBuffer) return;
    let sound = made.get(name);
    if (!sound) { const data = samples(name, 22050); if (!data) return; sound = AC.createBuffer(1, data.length, 22050); sound.getChannelData(0).set(data); made.set(name, sound); }
    const node = AC.createBufferSource(), gain = AC.createGain(); node.buffer = sound; node.playbackRate.value = rate; gain.gain.value = volume * 0.32;
    node.connect(gain); gain.connect(AC._sfx || AC.destination); node.start(AC.currentTime + delay);
  }
  return { NAMES: Object.keys(LAYERS).concat('claps', 'groan'), samples, play };
})();
