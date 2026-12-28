import { verifyPrDiffTruffle } from '../../modules/sprint100/pr-diff-truffle';

describe('verifyPrDiffTruffle', () => {
  it('passes valid pr_diff_truffle_val inside [5, 800] ms', () => {
    const res = verifyPrDiffTruffle({ subjectId: 'secrets-100-a', measured: 402.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 800 and invalid inputs', () => {
    expect(verifyPrDiffTruffle({ subjectId: 'secrets-100-b', measured: 998.75 }).passed).toBe(false);
    expect(() => verifyPrDiffTruffle({ subjectId: '', measured: 402.5 })).toThrow('subjectId');
    expect(() => verifyPrDiffTruffle({ subjectId: 'secrets-100-c', measured: -3 })).toThrow('pr_diff_truffle_val');
  });
});
