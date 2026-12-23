import { evaluateCvssCriticalSla } from '../../modules/sprint25/cvss-critical-sla';

describe('evaluateCvssCriticalSla', () => {
  it('approves nominal cvss_critical_sla_score values inside [1, 48] hours', () => {
    const ok = evaluateCvssCriticalSla({ entityKey: 'vuln-101', observedMetric: 24.5 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 48 and rejects negative inputs', () => {
    const over = evaluateCvssCriticalSla({ entityKey: 'vuln-102', observedMetric: 59.75 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateCvssCriticalSla({ entityKey: '', observedMetric: 24.5 })).toThrow('entityKey');
    expect(() => evaluateCvssCriticalSla({ entityKey: 'vuln-103', observedMetric: -1 })).toThrow('cvss_critical_sla_score');
  });
});
