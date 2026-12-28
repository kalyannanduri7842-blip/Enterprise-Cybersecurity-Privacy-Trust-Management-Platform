import { verifyChecksumVerify } from '../../modules/sprint100/checksum-verify';

describe('verifyChecksumVerify', () => {
  it('passes valid checksum_verify_val inside [100, 100] pct', () => {
    const res = verifyChecksumVerify({ subjectId: 'backup-100-a', measured: 100.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 100 and invalid inputs', () => {
    expect(verifyChecksumVerify({ subjectId: 'backup-100-b', measured: 104.0 }).passed).toBe(false);
    expect(() => verifyChecksumVerify({ subjectId: '', measured: 100.0 })).toThrow('subjectId');
    expect(() => verifyChecksumVerify({ subjectId: 'backup-100-c', measured: -3 })).toThrow('checksum_verify_val');
  });
});
