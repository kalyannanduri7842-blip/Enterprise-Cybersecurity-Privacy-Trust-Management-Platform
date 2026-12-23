import { evaluateTrustCenterUptime } from '../../modules/sprint25/trust-center-uptime';

describe('evaluateTrustCenterUptime', () => {
  it('approves nominal trust_center_uptime_score values inside [99, 100] pct', () => {
    const ok = evaluateTrustCenterUptime({ entityKey: 'trust-101', observedMetric: 99.5 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 100 and rejects negative inputs', () => {
    const over = evaluateTrustCenterUptime({ entityKey: 'trust-102', observedMetric: 105.0 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateTrustCenterUptime({ entityKey: '', observedMetric: 99.5 })).toThrow('entityKey');
    expect(() => evaluateTrustCenterUptime({ entityKey: 'trust-103', observedMetric: -1 })).toThrow('trust_center_uptime_score');
  });
});
