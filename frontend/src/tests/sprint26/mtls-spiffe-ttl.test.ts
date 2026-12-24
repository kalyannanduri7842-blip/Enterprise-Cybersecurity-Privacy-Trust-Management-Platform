import { checkMtlsSpiffeTtl } from '../../modules/sprint26/mtls-spiffe-ttl';

describe('checkMtlsSpiffeTtl', () => {
  it('passes valid mtls_spiffe_ttl_val readings within [1, 24] hours', () => {
    const res = checkMtlsSpiffeTtl({ targetId: 'zerotrust-26-a', reading: 12.5 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 24 and validates bounds', () => {
    expect(checkMtlsSpiffeTtl({ targetId: 'zerotrust-26-b', reading: 29.75 }).passed).toBe(false);
    expect(() => checkMtlsSpiffeTtl({ targetId: '', reading: 12.5 })).toThrow('targetId');
    expect(() => checkMtlsSpiffeTtl({ targetId: 'zerotrust-26-c', reading: -2 })).toThrow('mtls_spiffe_ttl_val');
  });
});
