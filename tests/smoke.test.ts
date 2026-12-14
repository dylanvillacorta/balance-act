import { describe, expect, it } from 'vitest';
import { IPC_CHANNELS } from '../src/shared/ipcChannels';

describe('smoke', () => {
  it('define todos los canales IPC requeridos', () => {
    expect(IPC_CHANNELS.DISCARD_GAME).toBe('balanceact:discard-game');
    expect(Object.keys(IPC_CHANNELS)).toHaveLength(11);
  });
});
