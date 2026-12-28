import { verifyTier1Soc2Valid } from '../../modules/sprint100/tier1-soc2-valid';

describe('verifyTier1Soc2Valid', () => {
  it('passes valid tier1_soc2_valid_val inside [1, 12] months_age', () => {
    const res = verifyTier1Soc2Valid({ subjectId: 'vendor-100-a', measured: 6.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 12 and invalid inputs', () => {
    expect(verifyTier1Soc2Valid({ subjectId: 'vendor-100-b', measured: 16.0 }).passed).toBe(false);
    expect(() => verifyTier1Soc2Valid({ subjectId: '', measured: 6.5 })).toThrow('subjectId');
    expect(() => verifyTier1Soc2Valid({ subjectId: 'vendor-100-c', measured: -3 })).toThrow('tier1_soc2_valid_val');
  });
});
