import { AdhanSoundId } from '../types';

class AudioEngine {
  private ctx: AudioContext | null = null;
  private alarmInterval: number | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    startOffset: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.22
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  public playTapFeedback() {
    this.playTone(587.33, 0, 0.08, 'sine', 0.08);
  }

  public playSuccessChime() {
    this.playTone(523.25, 0, 0.22, 'triangle', 0.16);
    this.playTone(659.25, 0.12, 0.25, 'triangle', 0.16);
    this.playTone(783.99, 0.24, 0.45, 'sine', 0.18);
  }

  public playAdhanCall(sound: AdhanSoundId, muted = false) {
    if (muted) return;

    // Hijaz / Bayati inspired serene melodic phrases synthesized cleanly offline
    if (sound === 'makkah') {
      const notes = [
        [293.66, 0, 0.65],
        [349.23, 0.65, 0.55],
        [440.0, 1.25, 0.9],
        [415.3, 2.2, 0.5],
        [349.23, 2.75, 0.6],
        [329.63, 3.4, 0.55],
        [293.66, 4.0, 1.1],
      ] as const;
      notes.forEach(([f, s, d]) => this.playTone(f, s, d, 'triangle', 0.22));
    } else if (sound === 'madinah') {
      const notes = [
        [329.63, 0, 0.6],
        [392.0, 0.62, 0.6],
        [440.0, 1.25, 0.85],
        [392.0, 2.15, 0.55],
        [349.23, 2.75, 0.65],
        [329.63, 3.45, 1.0],
      ] as const;
      notes.forEach(([f, s, d]) => this.playTone(f, s, d, 'sine', 0.24));
    } else {
      const notes = [
        [440.0, 0, 0.45],
        [554.37, 0.48, 0.45],
        [659.25, 0.96, 0.8],
      ] as const;
      notes.forEach(([f, s, d]) => this.playTone(f, s, d, 'sine', 0.18));
    }
  }

  public startMandatoryRingtone() {
    this.stopMandatoryRingtone();
    const playPhrase = () => {
      this.playTone(587.33, 0, 0.22, 'triangle', 0.28);
      this.playTone(739.99, 0.24, 0.22, 'triangle', 0.28);
      this.playTone(880.0, 0.48, 0.45, 'sine', 0.3);
      this.playTone(739.99, 0.98, 0.25, 'sine', 0.22);
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try {
          navigator.vibrate([220, 120, 220]);
        } catch {
          // ignore vibration restrictions
        }
      }
    };
    playPhrase();
    this.alarmInterval = window.setInterval(playPhrase, 2400);
  }

  public stopMandatoryRingtone() {
    if (this.alarmInterval !== null) {
      clearInterval(this.alarmInterval);
      this.alarmInterval = null;
    }
  }
}

export const audioEngine = new AudioEngine();
