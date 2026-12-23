import { evaluateEgressCidrAudit } from '../../modules/sprint25/egress-cidr-audit';

describe('evaluateEgressCidrAudit', () => {
  it('approves nominal egress_cidr_audit_score values inside [99, 100] pct_blocked', () => {
    const ok = evaluateEgressCidrAudit({ entityKey: 'ssrf-101', observedMetric: 99.5 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 100 and rejects negative inputs', () => {
    const over = evaluateEgressCidrAudit({ entityKey: 'ssrf-102', observedMetric: 105.0 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateEgressCidrAudit({ entityKey: '', observedMetric: 99.5 })).toThrow('entityKey');
    expect(() => evaluateEgressCidrAudit({ entityKey: 'ssrf-103', observedMetric: -1 })).toThrow('egress_cidr_audit_score');
  });
});
