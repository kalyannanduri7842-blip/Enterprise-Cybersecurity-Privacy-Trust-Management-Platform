import { verifyProdSshZeroPct } from '../../modules/sprint100/prod-ssh-zero-pct';

describe('verifyProdSshZeroPct', () => {
  it('passes valid prod_ssh_zero_pct_val inside [100, 100] pct_ephem', () => {
    const res = verifyProdSshZeroPct({ subjectId: 'soc2-100-a', measured: 100.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 100 and invalid inputs', () => {
    expect(verifyProdSshZeroPct({ subjectId: 'soc2-100-b', measured: 104.0 }).passed).toBe(false);
    expect(() => verifyProdSshZeroPct({ subjectId: '', measured: 100.0 })).toThrow('subjectId');
    expect(() => verifyProdSshZeroPct({ subjectId: 'soc2-100-c', measured: -3 })).toThrow('prod_ssh_zero_pct_val');
  });
});
