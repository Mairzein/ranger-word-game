// Tiny WebAudio bleeps, generated in code — no audio files, no network, the
// game stays 100% offline. The context is created lazily on the first user
// gesture (a key press or a tap), which is when browsers allow sound anyway.
// Every failure is swallowed: a browser without WebAudio must never crash
// the game (KPI: 0 crashes).

let ctx = null;

function tone(freq, seconds, type = 'sine', gainValue = 0.06, when = 0) {
  try {
    if (ctx === null) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(gainValue, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + seconds);
  } catch {
    // Sound is decoration; silence is always acceptable.
  }
}

export const sound = {
  type() { tone(660, 0.05, 'square', 0.03); },
  erase() { tone(330, 0.05, 'square', 0.03); },
  good() { tone(880, 0.09, 'sine', 0.06); tone(1320, 0.12, 'sine', 0.05, 0.07); },
  bad() { tone(160, 0.16, 'sawtooth', 0.05); },
  freeze() { tone(1180, 0.1, 'triangle', 0.06); tone(940, 0.14, 'triangle', 0.05, 0.08); },
  win() { tone(523, 0.12, 'sine', 0.06); tone(659, 0.12, 'sine', 0.06, 0.1); tone(784, 0.2, 'sine', 0.06, 0.2); },
  lose() { tone(392, 0.14, 'sine', 0.05); tone(330, 0.14, 'sine', 0.05, 0.12); tone(262, 0.22, 'sine', 0.05, 0.24); },
};
