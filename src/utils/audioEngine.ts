import { AudioSettings } from '../types/game';

export type MusicTheme = 'menu' | 'forest' | 'mountain' | 'boss' | 'victory';
export type SfxKind = 'click' | 'correct' | 'wrong' | 'crystal' | 'unlock' | 'attack' | 'victory';

interface NoteStep {
  lead: number;
  bass?: number;
  pad?: number;
  dur: number;
  wave?: OscillatorType;
}

/**
 * Sistem audio Web Audio API dengan anti-tumpuk (single active bus + generation token)
 * serta kepatuhan penuh terhadap kebijakan autoplay browser (menunggu interaksi pengguna).
 */
class FantasyAudioEngine {
  private ctx: AudioContext | null = null;
  private musicMasterGain: GainNode | null = null;
  private sfxMasterGain: GainNode | null = null;
  private activeTrackBus: GainNode | null = null;
  private activeOscillators: Set<OscillatorNode> = new Set();
  private loopTimer: number | null = null;
  private stepIndex = 0;
  private currentTheme: MusicTheme | null = null;
  private musicEpoch = 0;
  private hasUserGesture = false;
  private gestureListenerInstalled = false;
  private visibilityListenerInstalled = false;

  private settings: AudioSettings = {
    musicEnabled: true,
    sfxEnabled: true,
    muted: false,
    musicVolume: 0.45,
    sfxVolume: 0.7,
  };

  constructor() {
    if (typeof window !== 'undefined') {
      this.installAutoplayUnlockListeners();
      this.installVisibilityListener();
    }
  }

  private installAutoplayUnlockListeners() {
    if (this.gestureListenerInstalled) return;
    this.gestureListenerInstalled = true;

    const handleFirstGesture = () => {
      this.hasUserGesture = true;
      this.ensureContext();
      if (this.currentTheme && this.settings.musicEnabled && !this.settings.muted) {
        this.startMusicLoop(this.currentTheme);
      }
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };

    window.addEventListener('pointerdown', handleFirstGesture, { passive: true });
    window.addEventListener('keydown', handleFirstGesture, { passive: true });
  }

  private installVisibilityListener() {
    if (this.visibilityListenerInstalled) return;
    this.visibilityListenerInstalled = true;

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.stopMusicLoopOnly();
      } else if (
        this.hasUserGesture &&
        this.currentTheme &&
        this.settings.musicEnabled &&
        !this.settings.muted
      ) {
        this.startMusicLoop(this.currentTheme);
      }
    });
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined' || !this.hasUserGesture) return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.musicMasterGain = this.ctx.createGain();
      this.sfxMasterGain = this.ctx.createGain();

      // Low-pass filter lembut agar suara instrumen terdengar hangat, bukan kasar
      const warmthFilter = this.ctx.createBiquadFilter();
      warmthFilter.type = 'lowpass';
      warmthFilter.frequency.value = 2400;

      this.musicMasterGain.connect(warmthFilter);
      warmthFilter.connect(this.ctx.destination);
      this.sfxMasterGain.connect(this.ctx.destination);
      this.applyVolumes();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public isAudioUnlocked(): boolean {
    return this.hasUserGesture;
  }

  public updateSettings(next: AudioSettings) {
    this.settings = { ...next };
    this.applyVolumes();
    if (!this.settings.musicEnabled || this.settings.muted) {
      this.stopMusicLoopOnly();
    } else if (this.hasUserGesture && this.currentTheme && this.loopTimer === null) {
      this.startMusicLoop(this.currentTheme);
    }
  }

  private applyVolumes() {
    if (!this.ctx || !this.musicMasterGain || !this.sfxMasterGain) return;
    const now = this.ctx.currentTime;
    const mVol =
      this.settings.muted || !this.settings.musicEnabled ? 0 : this.settings.musicVolume * 0.24;
    const sVol =
      this.settings.muted || !this.settings.sfxEnabled ? 0 : this.settings.sfxVolume * 0.42;
    this.musicMasterGain.gain.setTargetAtTime(mVol, now, 0.05);
    this.sfxMasterGain.gain.setTargetAtTime(sVol, now, 0.02);
  }

  private getThemePattern(theme: MusicTheme): { tempoMs: number; notes: NoteStep[] } {
    switch (theme) {
      case 'menu':
        // Main Menu: Fantasy Adventure (harpa hangat + melodi flute ceria)
        return {
          tempoMs: 360,
          notes: [
            { lead: 392.0, bass: 130.81, pad: 261.63, dur: 0.34, wave: 'triangle' },
            { lead: 440.0, dur: 0.34, wave: 'sine' },
            { lead: 493.88, bass: 196.0, dur: 0.34, wave: 'triangle' },
            { lead: 587.33, pad: 293.66, dur: 0.52, wave: 'sine' },
            { lead: 523.25, bass: 164.81, dur: 0.34, wave: 'triangle' },
            { lead: 493.88, dur: 0.34, wave: 'sine' },
            { lead: 440.0, bass: 146.83, dur: 0.34, wave: 'triangle' },
            { lead: 392.0, pad: 246.94, dur: 0.54, wave: 'sine' },
          ],
        };
      case 'forest':
        // Forest of Triangles: Cheerful Magical Woodwind & Celesta
        return {
          tempoMs: 290,
          notes: [
            { lead: 523.25, bass: 174.61, pad: 329.63, dur: 0.26, wave: 'sine' },
            { lead: 659.25, dur: 0.26, wave: 'sine' },
            { lead: 783.99, bass: 196.0, dur: 0.28, wave: 'triangle' },
            { lead: 659.25, dur: 0.24, wave: 'sine' },
            { lead: 587.33, bass: 146.83, pad: 349.23, dur: 0.26, wave: 'triangle' },
            { lead: 698.46, dur: 0.26, wave: 'sine' },
            { lead: 659.25, bass: 130.81, dur: 0.26, wave: 'sine' },
            { lead: 523.25, dur: 0.42, wave: 'triangle' },
          ],
        };
      case 'mountain':
        // Mountain of Numbers: Adventure Orchestral Horn & Strings
        return {
          tempoMs: 340,
          notes: [
            { lead: 293.66, bass: 110.0, pad: 220.0, dur: 0.32, wave: 'triangle' },
            { lead: 440.0, dur: 0.32, wave: 'triangle' },
            { lead: 523.25, bass: 130.81, pad: 261.63, dur: 0.32, wave: 'triangle' },
            { lead: 587.33, dur: 0.46, wave: 'sawtooth' },
            { lead: 523.25, bass: 146.83, dur: 0.32, wave: 'triangle' },
            { lead: 440.0, dur: 0.32, wave: 'triangle' },
            { lead: 392.0, bass: 98.0, pad: 196.0, dur: 0.32, wave: 'triangle' },
            { lead: 440.0, dur: 0.48, wave: 'triangle' },
          ],
        };
      case 'boss':
        // Shadow Math Castle: Epic Fantasy Battle Ostinato
        return {
          tempoMs: 235,
          notes: [
            { lead: 220.0, bass: 82.41, pad: 164.81, dur: 0.21, wave: 'sawtooth' },
            { lead: 261.63, dur: 0.2, wave: 'sawtooth' },
            { lead: 293.66, bass: 98.0, dur: 0.2, wave: 'triangle' },
            { lead: 261.63, dur: 0.2, wave: 'sawtooth' },
            { lead: 329.63, bass: 110.0, pad: 220.0, dur: 0.22, wave: 'sawtooth' },
            { lead: 311.13, dur: 0.2, wave: 'triangle' },
            { lead: 293.66, bass: 92.5, dur: 0.2, wave: 'sawtooth' },
            { lead: 246.94, dur: 0.28, wave: 'sawtooth' },
          ],
        };
      case 'victory':
        // Triumphant Orchestral Fanfare
        return {
          tempoMs: 310,
          notes: [
            { lead: 523.25, bass: 130.81, pad: 261.63, dur: 0.28, wave: 'triangle' },
            { lead: 659.25, pad: 329.63, dur: 0.28, wave: 'triangle' },
            { lead: 783.99, bass: 196.0, pad: 392.0, dur: 0.28, wave: 'triangle' },
            { lead: 1046.5, pad: 523.25, dur: 0.56, wave: 'sine' },
            { lead: 783.99, bass: 164.81, dur: 0.28, wave: 'triangle' },
            { lead: 880.0, pad: 440.0, dur: 0.28, wave: 'triangle' },
            { lead: 987.77, dur: 0.28, wave: 'triangle' },
            { lead: 1046.5, bass: 130.81, pad: 523.25, dur: 0.65, wave: 'sine' },
          ],
        };
    }
  }

  public playMusic(theme: MusicTheme) {
    if (this.currentTheme === theme && this.loopTimer !== null) return;
    this.currentTheme = theme;
    this.stepIndex = 0;
    this.stopMusicLoopOnly();

    if (!this.hasUserGesture || !this.settings.musicEnabled || this.settings.muted) {
      return;
    }
    this.startMusicLoop(theme);
  }

  public unlockAndResume(theme?: MusicTheme) {
    this.hasUserGesture = true;
    this.ensureContext();
    if (theme) {
      this.playMusic(theme);
    } else if (
      this.currentTheme &&
      this.settings.musicEnabled &&
      !this.settings.muted &&
      this.loopTimer === null
    ) {
      this.startMusicLoop(this.currentTheme);
    }
  }

  private startMusicLoop(theme: MusicTheme) {
    // Selalu hentikan track sebelumnya terlebih dahulu agar tidak pernah bertumpuk
    this.stopMusicLoopOnly();
    const ctx = this.ensureContext();
    if (!ctx || !this.musicMasterGain) return;

    const epoch = ++this.musicEpoch;
    const trackBus = ctx.createGain();
    trackBus.gain.setValueAtTime(1, ctx.currentTime);
    trackBus.connect(this.musicMasterGain);
    this.activeTrackBus = trackBus;

    const { tempoMs, notes } = this.getThemePattern(theme);

    const scheduleStep = (freq: number, dur: number, wave: OscillatorType, peak: number) => {
      if (!this.ctx || this.musicEpoch !== epoch) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, now);

      env.gain.setValueAtTime(0.001, now);
      env.gain.exponentialRampToValueAtTime(peak, now + 0.035);
      env.gain.exponentialRampToValueAtTime(0.001, now + dur);

      osc.connect(env);
      env.connect(trackBus);

      this.activeOscillators.add(osc);
      osc.onended = () => {
        this.activeOscillators.delete(osc);
      };
      osc.start(now);
      osc.stop(now + dur + 0.03);
    };

    const playNext = () => {
      if (
        !this.ctx ||
        this.musicEpoch !== epoch ||
        this.settings.muted ||
        !this.settings.musicEnabled ||
        document.hidden
      ) {
        return;
      }
      if (this.ctx.state === 'suspended') return;

      const step = notes[this.stepIndex % notes.length];
      this.stepIndex++;

      scheduleStep(step.lead, step.dur, step.wave ?? 'triangle', 0.28);
      if (step.bass) {
        scheduleStep(step.bass, step.dur * 1.15, 'sine', 0.22);
      }
      if (step.pad) {
        scheduleStep(step.pad, step.dur * 1.35, 'sine', 0.14);
      }
    };

    playNext();
    this.loopTimer = window.setInterval(playNext, tempoMs);
  }

  private stopMusicLoopOnly() {
    this.musicEpoch++;
    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
    if (this.activeTrackBus && this.ctx) {
      const bus = this.activeTrackBus;
      const now = this.ctx.currentTime;
      try {
        bus.gain.setValueAtTime(bus.gain.value, now);
        bus.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
        window.setTimeout(() => {
          try {
            bus.disconnect();
          } catch {
            // ignore
          }
        }, 70);
      } catch {
        // ignore
      }
      this.activeTrackBus = null;
    }
    this.activeOscillators.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // ignore already stopped
      }
    });
    this.activeOscillators.clear();
  }

  public stopAll() {
    this.stopMusicLoopOnly();
  }

  public playSfx(kind: SfxKind) {
    this.hasUserGesture = true;
    if (this.settings.muted || !this.settings.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxMasterGain) return;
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
      gain.connect(this.sfxMasterGain!);
      osc.start(now + delay);
      osc.stop(now + delay + duration + 0.02);
    };

    switch (kind) {
      case 'click':
        triggerTone(620, 0, 0.07, 'triangle', 0.25, 780);
        break;
      case 'correct':
        triggerTone(523.25, 0, 0.13, 'triangle', 0.42);
        triggerTone(659.25, 0.08, 0.14, 'triangle', 0.45);
        triggerTone(783.99, 0.16, 0.24, 'sine', 0.5);
        break;
      case 'wrong':
        triggerTone(260, 0, 0.16, 'sawtooth', 0.22, 200);
        triggerTone(195, 0.12, 0.22, 'triangle', 0.26, 150);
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
        triggerTone(440, 0, 0.12, 'sawtooth', 0.36, 880);
        triggerTone(180, 0.08, 0.24, 'square', 0.3, 90);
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
