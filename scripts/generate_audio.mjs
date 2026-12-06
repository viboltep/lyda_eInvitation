import fs from 'fs';

// Generate a gentle romantic wedding chime & harp melody in 44.1kHz 16-bit PCM WAV
const sampleRate = 44100;
const durationSeconds = 24; // 24-second seamless loop
const totalSamples = sampleRate * durationSeconds;
const numChannels = 2;
const bytesPerSample = 2;
const blockAlign = numChannels * bytesPerSample;
const byteRate = sampleRate * blockAlign;
const dataSize = totalSamples * blockAlign;

const buffer = Buffer.alloc(44 + dataSize);

// RIFF header
buffer.write('RIFF', 0);
buffer.writeUInt32LE(36 + dataSize, 4);
buffer.write('WAVE', 8);
buffer.write('fmt ', 12);
buffer.writeUInt32LE(16, 16); // Subchunk1Size (16 for PCM)
buffer.writeUInt16LE(1, 20); // AudioFormat (1 for PCM)
buffer.writeUInt16LE(numChannels, 22);
buffer.writeUInt32LE(sampleRate, 24);
buffer.writeUInt32LE(byteRate, 28);
buffer.writeUInt16LE(blockAlign, 32);
buffer.writeUInt16LE(16, 34); // BitsPerSample
buffer.write('data', 36);
buffer.writeUInt32LE(dataSize, 40);

// Chords progression: D -> G -> A -> Bm
const chords = [
  [146.83, 220.00, 293.66, 369.99], // D
  [196.00, 246.94, 293.66, 392.00], // G
  [220.00, 277.18, 329.63, 440.00], // A
  [123.47, 185.00, 246.94, 293.66], // Bm
  [196.00, 246.94, 293.66, 392.00], // G
  [220.00, 293.66, 369.99, 440.00], // A sus
];

// Sequence of melody notes
const melody = [
  { time: 0.0, note: 587.33, dur: 1.5 },
  { time: 1.5, note: 659.25, dur: 1.0 },
  { time: 2.5, note: 739.99, dur: 2.0 },
  { time: 4.5, note: 659.25, dur: 1.5 },
  { time: 6.0, note: 587.33, dur: 2.0 },
  { time: 8.0, note: 493.88, dur: 1.5 },
  { time: 9.5, note: 440.00, dur: 1.5 },
  { time: 11.0, note: 493.88, dur: 1.5 },
  { time: 12.5, note: 587.33, dur: 3.5 },
  { time: 16.0, note: 739.99, dur: 2.0 },
  { time: 18.0, note: 659.25, dur: 1.5 },
  { time: 19.5, note: 587.33, dur: 2.0 },
  { time: 21.5, note: 440.00, dur: 2.5 }
];

let offset = 44;
for (let i = 0; i < totalSamples; i++) {
  const t = i / sampleRate;

  // Background warm pad / chord
  const chordIdx = Math.floor((t / 4) % chords.length);
  const currentChord = chords[chordIdx];
  let chordVal = 0;
  for (const freq of currentChord) {
    chordVal += Math.sin(2 * Math.PI * freq * t) * 0.04;
  }

  // Plucked melody (harp / chime like with exponential decay)
  let melodyVal = 0;
  for (const m of melody) {
    if (t >= m.time && t < m.time + m.dur + 0.8) {
      const dt = t - m.time;
      const env = Math.exp(-dt * 2.2); // plucked decay
      // Harmonics for rich bell/harp tone
      const tone = Math.sin(2 * Math.PI * m.note * dt) * 0.7 +
                   Math.sin(2 * Math.PI * m.note * 2 * dt) * 0.2 +
                   Math.sin(2 * Math.PI * m.note * 3 * dt) * 0.1;
      melodyVal += tone * env * 0.25;
    }
  }

  // Soft master volume with fade in and fade out for seamless looping
  let fade = 1.0;
  if (t < 1.0) fade = t;
  else if (t > durationSeconds - 1.0) fade = durationSeconds - t;

  const sample = Math.max(-1, Math.min(1, (chordVal + melodyVal) * fade * 0.85));
  const intSample = Math.floor(sample * 32767);

  // Left & Right channel with slight stereo phase
  buffer.writeInt16LE(intSample, offset);
  buffer.writeInt16LE(intSample, offset + 2);
  offset += 4;
}

fs.writeFileSync('public/music/wedding-song.wav', buffer);
console.log('Romantic wedding audio generated at public/music/wedding-song.wav');
