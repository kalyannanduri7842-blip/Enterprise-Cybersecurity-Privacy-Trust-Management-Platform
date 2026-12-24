import { checkGcmIvNonceUnique } from '../../modules/sprint26/gcm-iv-nonce-unique';

describe('checkGcmIvNonceUnique', () => {
  it('passes valid gcm_iv_nonce_unique_val readings within [0, 10000000] ops_key', () => {
    const res = checkGcmIvNonceUnique({ targetId: 'crypto-26-a', reading: 5000000.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 10000000 and validates bounds', () => {
    expect(checkGcmIvNonceUnique({ targetId: 'crypto-26-b', reading: 12500000.0 }).passed).toBe(false);
    expect(() => checkGcmIvNonceUnique({ targetId: '', reading: 5000000.0 })).toThrow('targetId');
    expect(() => checkGcmIvNonceUnique({ targetId: 'crypto-26-c', reading: -2 })).toThrow('gcm_iv_nonce_unique_val');
  });
});
