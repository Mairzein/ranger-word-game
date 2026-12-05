// SHIFTWORD Entry 4 — tiny WebAudio beeps, no assets, fully guarded:
// silence (not a crash) when audio is unavailable.
let audio = null;

function ctx() {
  try {
    if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') void audio.resume();
    return audio;
  } catch {
    return null;
  }
}

function tone(ac, freq, at, dur) {
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.06, at);
  gain.gain.exponentialRampToValueAtTime(0.001, at + dur);
  osc.start(at);
  osc.stop(at + dur + 0.02);
}

export function beep(kind) {
  const ac = ctx();
  if (!ac) return;
  try {
    const t0 = ac.currentTime;
    if (kind === 'win') {
      // Ascending two notes: the win is audible, not just visible.
      tone(ac, 523, t0, 0.1);
      tone(ac, 784, t0 + 0.11, 0.16);
    } else if (kind === 'lose') {
      tone(ac, 392, t0, 0.12);
      tone(ac, 262, t0 + 0.13, 0.18);
    } else {
      const freq = kind === 'submit' ? 520 : kind === 'freeze' ? 340 : kind === 'again' ? 660 : 440;
      tone(ac, freq, t0, 0.09);
    }
  } catch {
    // No sound is never a failure.
  }
}
