class SoundManager {
  private ctx: AudioContext | null = null;
  public muted = false;

  private getCtx(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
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
    durationSec: number,
    type: OscillatorType = 'sine',
    gainVal = 0.08,
    delaySec = 0
  ) {
    const ctx = this.getCtx();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime + delaySec);

      gain.gain.setValueAtTime(0.001, ctx.currentTime + delaySec);
      gain.gain.exponentialRampToValueAtTime(gainVal, ctx.currentTime + delaySec + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delaySec + durationSec);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + delaySec);
      osc.stop(ctx.currentTime + delaySec + durationSec + 0.02);
    } catch {
      // Ignore audio errors when autoplay blocked
    }
  }

  playClick() {
    this.playTone(540, 0.06, 'triangle', 0.05);
  }

  playCorrect(isBoss = false) {
    if (isBoss) {
      this.playTone(523.25, 0.12, 'triangle', 0.08, 0);
      this.playTone(659.25, 0.12, 'triangle', 0.08, 0.09);
      this.playTone(783.99, 0.14, 'triangle', 0.09, 0.18);
      this.playTone(1046.5, 0.25, 'triangle', 0.1, 0.27);
    } else {
      this.playTone(587.33, 0.1, 'sine', 0.07, 0);
      this.playTone(880, 0.18, 'sine', 0.08, 0.08);
    }
  }

  playWrong() {
    this.playTone(220, 0.14, 'sawtooth', 0.05, 0);
    this.playTone(175, 0.2, 'sawtooth', 0.05, 0.12);
  }

  playWarning() {
    this.playTone(440, 0.12, 'square', 0.06, 0);
    this.playTone(349.23, 0.18, 'square', 0.07, 0.13);
  }

  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.22, 'triangle', 0.09, idx * 0.11);
    });
  }
}

export const soundFx = new SoundManager();
