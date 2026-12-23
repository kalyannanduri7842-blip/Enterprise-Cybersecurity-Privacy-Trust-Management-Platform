import { evaluateTlsCertExpiry } from '../../modules/sprint25/tls-cert-expiry';

describe('evaluateTlsCertExpiry', () => {
  it('approves nominal tls_cert_expiry_score values inside [15, 365] days_left', () => {
    const ok = evaluateTlsCertExpiry({ entityKey: 'zerotrust-101', observedMetric: 190.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 365 and rejects negative inputs', () => {
    const over = evaluateTlsCertExpiry({ entityKey: 'zerotrust-102', observedMetric: 452.5 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateTlsCertExpiry({ entityKey: '', observedMetric: 190.0 })).toThrow('entityKey');
    expect(() => evaluateTlsCertExpiry({ entityKey: 'zerotrust-103', observedMetric: -1 })).toThrow('tls_cert_expiry_score');
  });
});
