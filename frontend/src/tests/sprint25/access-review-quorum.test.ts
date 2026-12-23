import { evaluateAccessReviewQuorum } from '../../modules/sprint25/access-review-quorum';

describe('evaluateAccessReviewQuorum', () => {
  it('approves nominal access_review_quorum_score values inside [95, 100] pct', () => {
    const ok = evaluateAccessReviewQuorum({ entityKey: 'soc2-101', observedMetric: 97.5 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 100 and rejects negative inputs', () => {
    const over = evaluateAccessReviewQuorum({ entityKey: 'soc2-102', observedMetric: 105.0 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateAccessReviewQuorum({ entityKey: '', observedMetric: 97.5 })).toThrow('entityKey');
    expect(() => evaluateAccessReviewQuorum({ entityKey: 'soc2-103', observedMetric: -1 })).toThrow('access_review_quorum_score');
  });
});
