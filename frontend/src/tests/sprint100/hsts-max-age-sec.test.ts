import { verifyHstsMaxAgeSec } from '../../modules/sprint100/hsts-max-age-sec';

describe('verifyHstsMaxAgeSec', () => {
  it('passes valid hsts_max_age_sec_val inside [31536000, 63072000] seconds', () => {
    const res = verifyHstsMaxAgeSec({ subjectId: 'headers-100-a', measured: 47304000.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 63072000 and invalid inputs', () => {
    expect(verifyHstsMaxAgeSec({ subjectId: 'headers-100-b', measured: 70956000.0 }).passed).toBe(false);
    expect(() => verifyHstsMaxAgeSec({ subjectId: '', measured: 47304000.0 })).toThrow('subjectId');
    expect(() => verifyHstsMaxAgeSec({ subjectId: 'headers-100-c', measured: -3 })).toThrow('hsts_max_age_sec_val');
  });
});
