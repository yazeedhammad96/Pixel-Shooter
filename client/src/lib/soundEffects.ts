// Retro arcade sound effects using Web Audio API
// No external dependencies needed!

let audioContext: AudioContext | null = null;

const getAudioContext = () => {
  if (!audioContext) {
    audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  return audioContext;
};

const playTone = (frequency: number, duration: number, volume: number = 0.3) => {
  const ctx = getAudioContext();
  const oscillator = ctx.createOscillator();
  const gainNode = ctx.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(ctx.destination);

  oscillator.frequency.value = frequency;
  oscillator.type = "square";

  gainNode.gain.setValueAtTime(volume, ctx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

  oscillator.start(ctx.currentTime);
  oscillator.stop(ctx.currentTime + duration);
};

const playBeep = (freq1: number, freq2: number, duration: number = 0.1) => {
  const ctx = getAudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.frequency.setValueAtTime(freq1, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(freq2, ctx.currentTime + duration);
  osc.type = "square";

  gain.gain.setValueAtTime(0.3, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + duration);
};

export const soundEffects = {
  // Shoot sound - quick high-pitched pop
  shoot: () => {
    playTone(800, 0.08, 0.25);
  },

  // Hit enemy - ascending beep pattern
  hit: () => {
    playBeep(600, 1000, 0.15);
  },

  // Miss shot - descending beep
  miss: () => {
    playBeep(300, 150, 0.2);
  },

  // Reload - mechanical sound (series of tones)
  reload: () => {
    const ctx = getAudioContext();
    const startTime = ctx.currentTime;
    playTone(400, 0.1, 0.2);
    setTimeout(() => playTone(500, 0.1, 0.2), 80);
    setTimeout(() => playTone(600, 0.15, 0.2), 160);
  },

  // Hit civilian - low warning buzz
  civilian: () => {
    playBeep(200, 150, 0.3);
  },

  // Bonus collected - rising trill
  bonus: () => {
    const ctx = getAudioContext();
    playBeep(400, 800, 0.2);
    setTimeout(() => playBeep(800, 1200, 0.15), 150);
  },

  // Game over - descending arpeggio
  gameOver: () => {
    const ctx = getAudioContext();
    playTone(800, 0.15, 0.2);
    setTimeout(() => playTone(600, 0.15, 0.2), 180);
    setTimeout(() => playTone(400, 0.2, 0.2), 360);
  },

  // No ammo warning - rapid beep
  noAmmo: () => {
    playTone(1200, 0.1, 0.25);
  }
};
