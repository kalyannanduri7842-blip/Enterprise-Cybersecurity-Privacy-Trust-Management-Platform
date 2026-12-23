import { evaluateLookalikeDomainDist } from '../../modules/sprint25/lookalike-domain-dist';

describe('evaluateLookalikeDomainDist', () => {
  it('approves nominal lookalike_domain_dist_score values inside [3, 50] edit_dist', () => {
    const ok = evaluateLookalikeDomainDist({ entityKey: 'phishing-101', observedMetric: 26.5 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 50 and rejects negative inputs', () => {
    const over = evaluateLookalikeDomainDist({ entityKey: 'phishing-102', observedMetric: 61.75 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateLookalikeDomainDist({ entityKey: '', observedMetric: 26.5 })).toThrow('entityKey');
    expect(() => evaluateLookalikeDomainDist({ entityKey: 'phishing-103', observedMetric: -1 })).toThrow('lookalike_domain_dist_score');
  });
});
