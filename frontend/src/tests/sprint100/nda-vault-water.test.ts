import { verifyNdaVaultWater } from '../../modules/sprint100/nda-vault-water';

describe('verifyNdaVaultWater', () => {
  it('passes valid nda_vault_water_val inside [1, 1] per_dl', () => {
    const res = verifyNdaVaultWater({ subjectId: 'trust-100-a', measured: 1.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 1 and invalid inputs', () => {
    expect(verifyNdaVaultWater({ subjectId: 'trust-100-b', measured: 5.0 }).passed).toBe(false);
    expect(() => verifyNdaVaultWater({ subjectId: '', measured: 1.0 })).toThrow('subjectId');
    expect(() => verifyNdaVaultWater({ subjectId: 'trust-100-c', measured: -3 })).toThrow('nda_vault_water_val');
  });
});
