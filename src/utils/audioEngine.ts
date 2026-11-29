import { AudioSettings } from '../types/game';

export type MusicTheme = 'menu' | 'forest' | 'mountain' | 'boss' | 'victory';
export type SfxKind = 'click' | 'correct' | 'wrong' | 'crystal' | 'unlock' | 'attack' | 'victory';

interface NoteStep {
  freq: number;
  dur: number;
  wave?: OscillatorType;
  harmony?: number;
}

/**
 * Sistem audio Web Audio API dengan dukungan musik instrumental fantasi
 * dan efek suara interaktif, serta slot siap pakai untuk file MP3 eksternal jika ditambahkan.
 */
class FantasyAudioEngine {
  private ctx: AudioContext | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private loopTimer: number | null = null;
  private stepIndex = 0;
  private currentTheme: MusicTheme | null = null;
  private settings: AudioSettings = {
    musicEnabled: true,
    sfxEnabled: true,
    muted: false,
    musicVolume: 0.45,
    sfxVolume: 0.7,
  };

  // Placeholder peta aset audio eksternal jika suatu saat ingin diganti dengan file .mp3/.ogg
  public readonly externalTrackRegistry: Record<MusicTheme, string | null> = {
    menu: null,
    forest: null,
    mountain: null,
    boss: null,
    victory: null,
  };

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain.connect(this.ctx.destination);
      this.sfxGain.connect(this.ctx.destination);
      this.applyVolumes();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public updateSettings(next: AudioSettings) {
    this.settings = { ...next };
    this.applyVolumes();
    if (!this.settings.musicEnabled || this.settings.muted) {
      this.stopMusicLoopOnly();
    } else if (this.currentTheme && this.loopTimer === null) {
      this.startMusicLoop(this.currentTheme);
    }
  }

  private applyVolumes() {
    if (!this.ctx || !this.musicGain || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const mVol = this.settings.muted || !this.settings.musicEnabled ? 0 : this.settings.musicVolume * 0.22;
    const sVol = this.settings.muted || !this.settings.sfxEnabled ? 0 : this.settings.sfxVolume * 0.4;
    this.musicGain.gain.setTargetAtTime(mVol, now, 0.05);
    this.sfxGain.gain.setTargetAtTime(sVol, now, 0.02);
  }

  private getThemePattern(theme: MusicTheme): { tempoMs: number; notes: NoteStep[] } {
    switch (theme) {
      case 'menu':
        // Fantasy adventure: ceria, hangat, arpeggio harpa
        return {
          tempoMs: 360,
          notes: [
            { freq: 392.0, dur: 0.34, wave: 'triangle', harmony: 261.63 },
            { freq: 440.0, dur: 0.34, wave: 'triangle' },
            { freq: 493.88, dur: 0.34, wave: 'triangle' },
            { freq: 587.33, dur: 0.5, wave: 'sine', harmony: 392.0 },
            { freq: 523.25, dur: 0.34, wave: 'triangle' },
            { freq: 493.88, dur: 0.34, wave: 'triangle' },
            { freq: 440.0, dur: 0.34, wave: 'triangle' },
            { freq: 392.0, dur: 0.5, wave: 'sine', harmony: 293.66 },
          ],
        };
      case 'forest':
        // Forest of Triangles: cheerful magical celesta/flute
        return {
          tempoMs: 300,
          notes: [
            { freq: 523.25, dur: 0.25, wave: 'sine', harmony: 329.63 },
            { freq: 659.25, dur: 0.25, wave: 'sine' },
            { freq: 783.99, dur: 0.28, wave: 'sine' },
            { freq: 659.25, dur: 0.25, wave: 'sine' },
            { freq: 587.33, dur: 0.25, wave: 'triangle', harmony: 349.23 },
            { freq: 698.46, dur: 0.25, wave: 'sine' },
            { freq: 659.25, dur: 0.25, wave: 'sine' },
            { freq: 523.25, dur: 0.4, wave: 'triangle' },
          ],
        };
      case 'mountain':
        // Mountain of Numbers: heroic orchestral fifths
        return {
          tempoMs: 340,
          notes: [
            { freq: 293.66, dur: 0.32, wave: 'triangle', harmony: 146.83 },
            { freq: 440.0, dur: 0.32, wave: 'triangle' },
            { freq: 523.25, dur: 0.32, wave: 'triangle', harmony: 261.63 },
            { freq: 587.33, dur: 0.45, wave: 'sawtooth' },
            { freq: 523.25, dur: 0.32, wave: 'triangle' },
            { freq: 440.0, dur: 0.32, wave: 'triangle' },
            { freq: 392.0, dur: 0.32, wave: 'triangle', harmony: 196.0 },
            { freq: 440.0, dur: 0.45, wave: 'triangle' },
          ],
        };
      case 'boss':
        // Shadow Math Castle: epic minor battle ostinato
        return {
          tempoMs: 240,
          notes: [
            { freq: 220.0, dur: 0.2, wave: 'sawtooth', harmony: 110.0 },
            { freq: 261.63, dur: 0.2, wave: 'sawtooth' },
            { freq: 293.66, dur: 0.2, wave: 'square' },
            { freq: 261.63, dur: 0.2, wave: 'sawtooth' },
            { freq: 329.63, dur: 0.22, wave: 'sawtooth', harmony: 164.81 },
            { freq: 311.13, dur: 0.2, wave: 'square' },
            { freq: 293.66, dur: 0.2, wave: 'sawtooth' },
            { freq: 246.94, dur: 0.28, wave: 'sawtooth', harmony: 123.47 },
          ],
        };
      case 'victory':
        // Triumphant orchestral fanfare
        return {
          tempoMs: 310,
          notes: [
            { freq: 523.25, dur: 0.28, wave: 'triangle', harmony: 261.63 },
            { freq: 659.25, dur: 0.28, wave: 'triangle', harmony: 329.63 },
            { freq: 783.99, dur: 0.28, wave: 'triangle', harmony: 392.0 },
            { freq: 1046.5, dur: 0.55, wave: 'sine', harmony: 523.25 },
            { freq: 783.99, dur: 0.28, wave: 'triangle' },
            { freq: 880.0, dur: 0.28, wave: 'triangle', harmony: 440.0 },
            { freq: 987.77, dur: 0.28, wave: 'triangle' },
            { freq: 1046.5, dur: 0.65, wave: 'sine', harmony: 523.25 },
          ],
        };
    }
  }

  public playMusic(theme: MusicTheme) {
    if (this.currentTheme === theme && this.loopTimer !== null) return;
    this.currentTheme = theme;
    this.stepIndex = 0;
    this.stopMusicLoopOnly();
    if (!this.settings.musicEnabled || this.settings.muted) return;
    this.startMusicLoop(theme);
  }

  public unlockAndResume(theme?: MusicTheme) {
    this.ensureContext();
    if (theme) {
      this.playMusic(theme);
    } else if (this.currentTheme && this.settings.musicEnabled && !this.settings.muted && this.loopTimer === null) {
      this.startMusicLoop(this.currentTheme);
    }
  }

  private startMusicLoop(theme: MusicTheme) {
    const ctx = this.ensureContext();
    if (!ctx || !this.musicGain) return;

    const { tempoMs, notes } = this.getThemePattern(theme);

    const playNext = () => {
      if (!this.ctx || !this.musicGain || this.settings.muted || !this.settings.musicEnabled) {
        return;
      }
      if (this.ctx.state === 'suspended') return;

      const step = notes[this.stepIndex % notes.length];
      this.stepIndex++;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = step.wave ?? 'triangle';
      osc.frequency.setValueAtTime(step.freq, now);

      env.gain.setValueAtTime(0.001, now);
      env.gain.exponentialRampToValueAtTime(0.28, now + 0.04);
      env.gain.exponentialRampToValueAtTime(0.001, now + step.dur);

      osc.connect(env);
      env.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + step.dur + 0.03);

      if (step.harmony) {
        const hOsc = this.ctx.createOscillator();
        const hEnv = this.ctx.createGain();
        hOsc.type = 'sine';
        hOsc.frequency.setValueAtTime(step.harmony, now);
        hEnv.gain.setValueAtTime(0.001, now);
        hEnv.gain.exponentialRampToValueAtTime(0.18, now + 0.05);
        hEnv.gain.exponentialRampToValueAtTime(0.001, now + step.dur * 1.15);
        hOsc.connect(hEnv);
        hEnv.connect(this.musicGain);
        hOsc.start(now);
        hOsc.stop(now + step.dur * 1.2);
      }
    };

    playNext();
    this.loopTimer = window.setInterval(playNext, tempoMs);
  }

  private stopMusicLoopOnly() {
    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
  }

  public stopAll() {
    this.stopMusicLoopOnly();
  }

  public playSfx(kind: SfxKind) {
    if (this.settings.muted || !this.settings.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    const triggerTone = (
      freq: number,
      delay: number,
      duration: number,
      type: OscillatorType = 'sine',
      peak = 0.45,
      endFreq?: number
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + delay);
      if (endFreq) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + delay + duration);
      }
      gain.gain.setValueAtTime(0.001, now + delay);
      gain.gain.exponentialRampToValueAtTime(peak, now + delay + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + duration);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(now + delay);
      osc.stop(now + delay + duration + 0.02);
    };

    switch (kind) {
      case 'click':
        triggerTone(620, 0, 0.07, 'triangle', 0.28, 780);
        break;
      case 'correct':
        triggerTone(523.25, 0, 0.13, 'triangle', 0.42);
        triggerTone(659.25, 0.08, 0.14, 'triangle', 0.45);
        triggerTone(783.99, 0.16, 0.24, 'sine', 0.5);
        break;
      case 'wrong':
        triggerTone(260, 0, 0.16, 'sawtooth', 0.25, 200);
        triggerTone(195, 0.12, 0.22, 'triangle', 0.28, 150);
        break;
      case 'crystal':
        [587.33, 739.99, 880, 1174.66].forEach((f, i) => {
          triggerTone(f, i * 0.07, 0.25, 'sine', 0.4);
        });
        break;
      case 'unlock':
        [392, 493.88, 587.33, 783.99].forEach((f, i) => {
          triggerTone(f, i * 0.08, 0.28, 'triangle', 0.42);
        });
        break;
      case 'attack':
        triggerTone(440, 0, 0.12, 'sawtooth', 0.4, 880);
        triggerTone(180, 0.08, 0.24, 'square', 0.35, 90);
        break;
      case 'victory':
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
          triggerTone(f, i * 0.1, 0.38, 'triangle', 0.45);
        });
        break;
    }
  }
}

export const audioEngine = new FantasyAudioEngine();
