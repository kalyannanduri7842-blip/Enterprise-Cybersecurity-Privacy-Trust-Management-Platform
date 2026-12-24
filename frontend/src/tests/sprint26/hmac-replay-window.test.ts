import { checkHmacReplayWindow } from '../../modules/sprint26/hmac-replay-window';

describe('checkHmacReplayWindow', () => {
  it('passes valid hmac_replay_window_val readings within [0, 180] seconds', () => {
    const res = checkHmacReplayWindow({ targetId: 'api-26-a', reading: 90.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 180 and validates bounds', () => {
    expect(checkHmacReplayWindow({ targetId: 'api-26-b', reading: 225.0 }).passed).toBe(false);
    expect(() => checkHmacReplayWindow({ targetId: '', reading: 90.0 })).toThrow('targetId');
    expect(() => checkHmacReplayWindow({ targetId: 'api-26-c', reading: -2 })).toThrow('hmac_replay_window_val');
  });
});
