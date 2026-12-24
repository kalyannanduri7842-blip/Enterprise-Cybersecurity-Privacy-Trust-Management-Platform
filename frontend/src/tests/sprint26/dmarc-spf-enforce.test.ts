import { checkDmarcSpfEnforce } from '../../modules/sprint26/dmarc-spf-enforce';

describe('checkDmarcSpfEnforce', () => {
  it('passes valid dmarc_spf_enforce_val readings within [100, 100] pct', () => {
    const res = checkDmarcSpfEnforce({ targetId: 'phish-26-a', reading: 100.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 100 and validates bounds', () => {
    expect(checkDmarcSpfEnforce({ targetId: 'phish-26-b', reading: 104.0 }).passed).toBe(false);
    expect(() => checkDmarcSpfEnforce({ targetId: '', reading: 100.0 })).toThrow('targetId');
    expect(() => checkDmarcSpfEnforce({ targetId: 'phish-26-c', reading: -2 })).toThrow('dmarc_spf_enforce_val');
  });
});
