import { verifyDpiaRiskScore } from '../../modules/sprint100/dpia-risk-score';

describe('verifyDpiaRiskScore', () => {
  it('passes valid dpia_risk_score_val inside [0, 14] risk_pts', () => {
    const res = verifyDpiaRiskScore({ subjectId: 'privacy-100-a', measured: 7.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 14 and invalid inputs', () => {
    expect(verifyDpiaRiskScore({ subjectId: 'privacy-100-b', measured: 18.0 }).passed).toBe(false);
    expect(() => verifyDpiaRiskScore({ subjectId: '', measured: 7.0 })).toThrow('subjectId');
    expect(() => verifyDpiaRiskScore({ subjectId: 'privacy-100-c', measured: -3 })).toThrow('dpia_risk_score_val');
  });
});
