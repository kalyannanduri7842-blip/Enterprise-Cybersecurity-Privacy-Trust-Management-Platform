import { verifyLeastPrivRatio } from '../../modules/sprint100/least-priv-ratio';

describe('verifyLeastPrivRatio', () => {
  it('passes valid least_priv_ratio_val inside [80, 100] pct_used', () => {
    const res = verifyLeastPrivRatio({ subjectId: 'iam-100-a', measured: 90.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 100 and invalid inputs', () => {
    expect(verifyLeastPrivRatio({ subjectId: 'iam-100-b', measured: 105.0 }).passed).toBe(false);
    expect(() => verifyLeastPrivRatio({ subjectId: '', measured: 90.0 })).toThrow('subjectId');
    expect(() => verifyLeastPrivRatio({ subjectId: 'iam-100-c', measured: -3 })).toThrow('least_priv_ratio_val');
  });
});
