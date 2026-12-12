// Makes the app's three short sounds as small mono WAV files (no samples from anywhere else):
// a soft chord when a piece is added, a runway beat when an outfit is finished, and a chime
// when an outfit is worn. Run with: node scripts/make-sounds.js
const fs = require('fs');
const path = require('path');

const RATE = 22050;

function wav(samples) {
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((s, i) => data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s)) * 32767), i * 2));
  const h = Buffer.alloc(44);
  h.write('RIFF', 0);
  h.writeUInt32LE(36 + data.length, 4);
  h.write('WAVE', 8);
  h.write('fmt ', 12);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22);
  h.writeUInt32LE(RATE, 24);
  h.writeUInt32LE(RATE * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write('data', 36);
  h.writeUInt32LE(data.length, 40);
  return Buffer.concat([h, data]);
}

const hz = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

/** A soft major chord: C, E, G and the C above, with a gentle attack and a long fade. */
function chord() {
  const n = Math.round(RATE * 1.4);
  const notes = [60, 64, 67, 72].map(hz);
  const out = new Array(n).fill(0);
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    const env = Math.min(1, t / 0.02) * Math.exp(-t * 2.6);
    let s = 0;
    notes.forEach((f, k) => {
      // A touch of the octave above gives it a warm, piano-like body.
      s += (Math.sin(2 * Math.PI * f * t) + 0.25 * Math.sin(4 * Math.PI * f * t)) * (k === 3 ? 0.6 : 1);
    });
    out[i] = (s / notes.length) * env * 0.55;
  }
  return out;
}

/** Three kick-drum beats, boom, boom, boom, for the runway moment. */
function runway() {
  const n = Math.round(RATE * 1.7);
  const out = new Array(n).fill(0);
  [0, 0.45, 0.9].forEach((start, k) => {
    const s0 = Math.round(start * RATE);
    let phase = 0;
    for (let i = 0; i < RATE * 0.5 && s0 + i < n; i++) {
      const t = i / RATE;
      const f = 45 + 95 * Math.exp(-t * 28);
      phase += (2 * Math.PI * f) / RATE;
      const env = Math.min(1, t / 0.003) * Math.exp(-t * 7);
      out[s0 + i] += Math.sin(phase) * env * (k === 2 ? 0.95 : 0.8);
    }
  });
  return out;
}

/** A bright three-note chime, rising, for an outfit worn. */
function chime() {
  const n = Math.round(RATE * 1.6);
  const out = new Array(n).fill(0);
  [79, 84, 88].forEach((m, k) => {
    const f = hz(m);
    const s0 = Math.round(k * 0.11 * RATE);
    for (let i = 0; s0 + i < n; i++) {
      const t = i / RATE;
      const env = Math.min(1, t / 0.004) * Math.exp(-t * 3.2);
      // Bell partials.
      const s = Math.sin(2 * Math.PI * f * t) + 0.4 * Math.sin(2 * Math.PI * f * 2.76 * t) * Math.exp(-t * 6);
      out[s0 + i] += s * env * 0.3;
    }
  });
  return out;
}

const dir = path.join(__dirname, '..', 'assets', 'sounds');
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, 'chord.wav'), wav(chord()));
fs.writeFileSync(path.join(dir, 'runway.wav'), wav(runway()));
fs.writeFileSync(path.join(dir, 'chime.wav'), wav(chime()));
console.log('ok');
