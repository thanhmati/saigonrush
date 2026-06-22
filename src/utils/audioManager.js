// --- WEB AUDIO API CHIPTUNE AUDIO MANAGER ---
// Synthesizes retro chiptune sounds and background music dynamically in the browser
// to ensure audio works instantly and performantly without loading heavy audio assets.

let audioCtx = null;
let bgmInterval = null;
let bgmStartTime = 0;
let nextNoteTime = 0;
const activeOscillators = new Set();

// Tempo & sequencing variables
const TEMPO = 130; // BPM
const BEAT_DURATION = 60 / TEMPO; // Time of one beat in seconds
const STEP_DURATION = BEAT_DURATION / 2; // Eighth note step (approx 0.115s)

// Initialize Audio Context on user interaction (resolves autoplay policies)
export const initAudio = () => {
  if (audioCtx) return audioCtx;
  
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    console.warn("Web Audio API is not supported in this browser.");
    return null;
  }
  
  audioCtx = new AudioContextClass();
  return audioCtx;
};

const getAudioContext = () => {
  if (!audioCtx) {
    initAudio();
  }
  
  // Resume if suspended by browser security policy
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
};

// Play a short synth tone with a specific envelope
const playTone = (freq, type, start, duration, startVol, endVol, rampType = 'exponential') => {
  const ctx = getAudioContext();
  if (!ctx) return null;

  const osc = ctx.createOscillator();
  const gainNode = ctx.createGain();
  
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  
  gainNode.gain.setValueAtTime(startVol, start);
  if (rampType === 'exponential') {
    gainNode.gain.exponentialRampToValueAtTime(Math.max(0.0001, endVol), start + duration);
  } else {
    gainNode.gain.linearRampToValueAtTime(endVol, start + duration);
  }
  
  osc.connect(gainNode);
  gainNode.connect(ctx.destination);
  
  osc.start(start);
  osc.stop(start + duration);
  
  // Track active oscillators so we can stop them if needed
  activeOscillators.add(osc);
  osc.onended = () => {
    activeOscillators.delete(osc);
    osc.disconnect();
    gainNode.disconnect();
  };
  
  return osc;
};

// Play short SFX
export const playSFX = (type) => {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  switch (type) {
    case 'jump': {
      // Short rising frequency sweep (triangle wave)
      const duration = 0.18;
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.exponentialRampToValueAtTime(500, now + duration);
      
      gainNode.gain.setValueAtTime(0.15, now);
      gainNode.gain.linearRampToValueAtTime(0.0001, now + duration);
      
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      osc.start(now);
      osc.stop(now + duration);
      break;
    }
    
    case 'slide': {
      // Low friction sound using a sawtooth wave and a low-pass filter
      const duration = 0.45;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gainNode = ctx.createGain();
      
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.linearRampToValueAtTime(45, now + duration);
      
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(250, now);
      filter.frequency.exponentialRampToValueAtTime(80, now + duration);
      
      gainNode.gain.setValueAtTime(0.12, now);
      gainNode.gain.linearRampToValueAtTime(0.0001, now + duration);
      
      osc.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      osc.start(now);
      osc.stop(now + duration);
      break;
    }
    
    case 'collect': {
      // Classic quick high-pitched double chime (E6 then B6)
      const duration1 = 0.08;
      const duration2 = 0.16;
      playTone(1318.51, 'sine', now, duration1, 0.1, 0.001); // E6
      playTone(1975.53, 'sine', now + 0.06, duration2, 0.1, 0.001); // B6
      break;
    }
    
    case 'powerup': {
      // Futuristic ascending retro arpeggio: C5 -> E5 -> G5 -> C6
      const notes = [523.25, 659.25, 783.99, 1046.50];
      notes.forEach((freq, idx) => {
        playTone(freq, 'square', now + idx * 0.06, 0.15, 0.05, 0.001);
      });
      break;
    }

    case 'shield_break': {
      // Shattering high frequencies falling down
      const duration = 0.35;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(1200, now);
      osc1.frequency.linearRampToValueAtTime(200, now + duration);
      
      osc2.type = 'square';
      osc2.frequency.setValueAtTime(800, now);
      osc2.frequency.linearRampToValueAtTime(100, now + duration);
      
      gainNode.gain.setValueAtTime(0.08, now);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      
      osc1.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      osc1.start(now);
      osc1.stop(now + duration);
      osc2.start(now);
      osc2.stop(now + duration);
      break;
    }
    
    case 'crash': {
      // Noise burst combined with low frequency rumble
      const duration = 0.6;
      
      // 1. Noise Generator for debris explosion
      const bufferSize = ctx.sampleRate * duration;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1; // White noise
      }
      
      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = buffer;
      
      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = 'lowpass';
      noiseFilter.frequency.setValueAtTime(800, now);
      noiseFilter.frequency.exponentialRampToValueAtTime(80, now + duration * 0.8);
      
      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.18, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      
      noiseSource.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      
      // 2. Low Frequency Rumble
      const rumbleOsc = ctx.createOscillator();
      const rumbleGain = ctx.createGain();
      
      rumbleOsc.type = 'sawtooth';
      rumbleOsc.frequency.setValueAtTime(90, now);
      rumbleOsc.frequency.linearRampToValueAtTime(20, now + duration * 0.7);
      
      rumbleGain.gain.setValueAtTime(0.25, now);
      rumbleGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.8);
      
      rumbleOsc.connect(rumbleGain);
      rumbleGain.connect(ctx.destination);
      
      noiseSource.start(now);
      noiseSource.stop(now + duration);
      rumbleOsc.start(now);
      rumbleOsc.stop(now + duration);
      break;
    }
    
    default:
      break;
  }
};

// Sequences and loops the BGM chiptune music track
export const playBGM = () => {
  const ctx = getAudioContext();
  if (!ctx) return;
  
  if (bgmInterval) return; // BGM is already running

  let step = 0;
  
  // Chords progression: Am (A, C, E) -> F (F, A, C) -> C (C, E, G) -> G (G, B, D)
  const bassNotes = [
    110.00, // A2
    87.31,  // F2
    130.81, // C3
    98.00   // G2
  ];
  
  // Simple cheerful melody notes
  const melodyNotes = [
    // Am
    440.00, 493.88, 523.25, 587.33, 440.00, 523.25, 587.33, 659.25,
    // F
    349.23, 392.00, 440.00, 523.25, 349.23, 440.00, 523.25, 587.33,
    // C
    523.25, 587.33, 659.25, 783.99, 523.25, 659.25, 783.99, 880.00,
    // G
    392.00, 440.00, 493.88, 587.33, 392.00, 493.88, 587.33, 659.25
  ];

  const scheduleBar = (barTime) => {
    const chordIdx = Math.floor(step / 8) % 4;
    const bassFreq = bassNotes[chordIdx];
    
    // Play Bass Notes on steps 0, 2, 4, 6 (quarter notes)
    for (let i = 0; i < 8; i += 2) {
      const noteTime = barTime + (i * STEP_DURATION);
      if (noteTime < ctx.currentTime) continue;
      
      const bassOsc = ctx.createOscillator();
      const bassGain = ctx.createGain();
      
      bassOsc.type = 'triangle';
      bassOsc.frequency.setValueAtTime(bassFreq, noteTime);
      
      bassGain.gain.setValueAtTime(0.08, noteTime);
      bassGain.gain.exponentialRampToValueAtTime(0.001, noteTime + STEP_DURATION * 1.8);
      
      bassOsc.connect(bassGain);
      bassGain.connect(ctx.destination);
      
      bassOsc.start(noteTime);
      bassOsc.stop(noteTime + STEP_DURATION * 1.8);
      
      activeOscillators.add(bassOsc);
      bassOsc.onended = () => {
        activeOscillators.delete(bassOsc);
        bassOsc.disconnect();
        bassGain.disconnect();
      };
    }
    
    // Play Melody Notes (with rhythmic syncopation)
    for (let i = 0; i < 8; i++) {
      const noteTime = barTime + (i * STEP_DURATION);
      if (noteTime < ctx.currentTime) continue;
      
      // Rhythm check: skip some notes for groove
      if (i === 2 || i === 5) continue;
      
      const melodyFreq = melodyNotes[(chordIdx * 8 + i) % melodyNotes.length];
      
      const melOsc = ctx.createOscillator();
      const melGain = ctx.createGain();
      
      // Warm sine wave melody
      melOsc.type = 'sine';
      melOsc.frequency.setValueAtTime(melodyFreq, noteTime);
      
      // Slight volume accent on first beat of the bar
      const vol = i === 0 ? 0.032 : 0.024;
      melGain.gain.setValueAtTime(vol, noteTime);
      melGain.gain.exponentialRampToValueAtTime(0.001, noteTime + STEP_DURATION * 0.95);
      
      melOsc.connect(melGain);
      melGain.connect(ctx.destination);
      
      melOsc.start(noteTime);
      melOsc.stop(noteTime + STEP_DURATION * 0.95);
      
      activeOscillators.add(melOsc);
      melOsc.onended = () => {
        activeOscillators.delete(melOsc);
        melOsc.disconnect();
        melGain.disconnect();
      };
    }
    
    step += 8;
  };
  
  // Scheduling loop
  let nextBarTime = ctx.currentTime + 0.05;
  
  const scheduler = () => {
    scheduleBar(nextBarTime);
    nextBarTime += 8 * STEP_DURATION;
    bgmInterval = setTimeout(scheduler, 8 * STEP_DURATION * 1000);
  };
  
  scheduler();
};

// Stops the BGM chiptune loop and cuts all playing nodes instantly
export const stopBGM = () => {
  if (bgmInterval) {
    clearTimeout(bgmInterval);
    bgmInterval = null;
  }
  
  // Instantly stop all active chiptune voices
  activeOscillators.forEach((osc) => {
    try {
      osc.stop();
    } catch (e) {
      // already stopped
    }
    osc.disconnect();
  });
  activeOscillators.clear();
};
