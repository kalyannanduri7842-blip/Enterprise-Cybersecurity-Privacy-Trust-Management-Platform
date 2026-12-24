import { checkDpaSubprocessorTtl } from '../../modules/sprint26/dpa-subprocessor-ttl';

describe('checkDpaSubprocessorTtl', () => {
  it('passes valid dpa_subprocessor_ttl_val readings within [1, 365] days', () => {
    const res = checkDpaSubprocessorTtl({ targetId: 'vendor-26-a', reading: 183.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 365 and validates bounds', () => {
    expect(checkDpaSubprocessorTtl({ targetId: 'vendor-26-b', reading: 456.0 }).passed).toBe(false);
    expect(() => checkDpaSubprocessorTtl({ targetId: '', reading: 183.0 })).toThrow('targetId');
    expect(() => checkDpaSubprocessorTtl({ targetId: 'vendor-26-c', reading: -2 })).toThrow('dpa_subprocessor_ttl_val');
  });
});
