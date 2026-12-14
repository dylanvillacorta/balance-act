import { describe, expect, it, vi } from 'vitest';
import { AudioContextLike, createSoundEngine, SoundEffect } from '../../src/renderer/audio';

function createMockAudioContext() {
  const startCalls: number[] = [];
  const stopCalls: number[] = [];
  const createOscillator = vi.fn(() => ({
    type: 'sine' as OscillatorType,
    frequency: {
      setValueAtTime: vi.fn(),
      exponentialRampToValueAtTime: vi.fn(),
    },
    connect: vi.fn(),
    start: vi.fn((when?: number) => {
      startCalls.push(when ?? 0);
    }),
    stop: vi.fn((when?: number) => {
      stopCalls.push(when ?? 0);
    }),
  }));
  const createGain = vi.fn(() => ({
    gain: {
      setValueAtTime: vi.fn(),
      linearRampToValueAtTime: vi.fn(),
      exponentialRampToValueAtTime: vi.fn(),
    },
    connect: vi.fn(),
  }));

  const ctx: AudioContextLike = {
    currentTime: 10,
    state: 'running',
    destination: {},
    resume: vi.fn(async () => {}),
    close: vi.fn(async () => {}),
    createOscillator,
    createGain,
  };

  return { ctx, createOscillator, createGain, startCalls, stopCalls };
}

describe('soundEngine (Web Audio sintetizado)', () => {
  it('no crea ni reproduce nada cuando audioEnabled es false', () => {
    const factory = vi.fn(() => createMockAudioContext().ctx);
    const engine = createSoundEngine({
      enabled: false,
      volume: 0.8,
      createAudioContext: factory,
    });

    const effects: SoundEffect[] = ['choose', 'nextWeek', 'risk', 'closure', 'click'];
    for (const effect of effects) {
      expect(engine.play(effect)).toBe(false);
    }
    expect(factory).not.toHaveBeenCalled();
  });

  it('no suena cuando volume es 0 y respeta setConfig dinámico', () => {
    const mock = createMockAudioContext();
    const factory = vi.fn(() => mock.ctx);
    const engine = createSoundEngine({
      enabled: true,
      volume: 0,
      createAudioContext: factory,
    });

    expect(engine.play('choose')).toBe(false);
    expect(factory).not.toHaveBeenCalled();

    engine.setConfig({ volume: 0.6 });
    expect(engine.play('choose')).toBe(true);
    expect(mock.createOscillator).toHaveBeenCalled();
    expect(mock.startCalls.length).toBeGreaterThan(0);

    engine.setConfig({ enabled: false });
    const countBeforeMute = mock.createOscillator.mock.calls.length;
    expect(engine.play('closure')).toBe(false);
    expect(mock.createOscillator.mock.calls.length).toBe(countBeforeMute);

    engine.dispose();
  });

  it('reproduce los 5 efectos requeridos y acota volumen a 0..1', () => {
    const mock = createMockAudioContext();
    const engine = createSoundEngine({
      enabled: true,
      volume: 1.5,
      createAudioContext: () => mock.ctx,
    });

    expect(engine.getConfig().volume).toBe(1);
    engine.setConfig({ volume: -0.4 });
    expect(engine.getConfig().volume).toBe(0);

    engine.setConfig({ volume: 0.7 });
    const effects: SoundEffect[] = ['choose', 'nextWeek', 'risk', 'closure', 'click'];
    for (const effect of effects) {
      expect(engine.play(effect)).toBe(true);
    }
  });
});
