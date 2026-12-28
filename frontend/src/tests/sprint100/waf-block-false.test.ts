import { verifyWafBlockFalse } from '../../modules/sprint100/waf-block-false';

describe('verifyWafBlockFalse', () => {
  it('passes valid waf_block_false_val inside [0, 0.5] pct_fp', () => {
    const res = verifyWafBlockFalse({ subjectId: 'devops-100-a', measured: 0.25 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 0.5 and invalid inputs', () => {
    expect(verifyWafBlockFalse({ subjectId: 'devops-100-b', measured: 4.5 }).passed).toBe(false);
    expect(() => verifyWafBlockFalse({ subjectId: '', measured: 0.25 })).toThrow('subjectId');
    expect(() => verifyWafBlockFalse({ subjectId: 'devops-100-c', measured: -3 })).toThrow('waf_block_false_val');
  });
});
