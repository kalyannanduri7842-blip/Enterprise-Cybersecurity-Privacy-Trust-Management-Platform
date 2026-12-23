import { evaluateConsentVersionDrift } from '../../modules/sprint25/consent-version-drift';

describe('evaluateConsentVersionDrift', () => {
  it('approves nominal consent_version_drift_score values inside [90, 100] pct', () => {
    const ok = evaluateConsentVersionDrift({ entityKey: 'privacy-101', observedMetric: 95.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 100 and rejects negative inputs', () => {
    const over = evaluateConsentVersionDrift({ entityKey: 'privacy-102', observedMetric: 105.0 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateConsentVersionDrift({ entityKey: '', observedMetric: 95.0 })).toThrow('entityKey');
    expect(() => evaluateConsentVersionDrift({ entityKey: 'privacy-103', observedMetric: -1 })).toThrow('consent_version_drift_score');
  });
});
