import { evaluateSecretEntropyBits } from '../../modules/sprint25/secret-entropy-bits';

describe('evaluateSecretEntropyBits', () => {
  it('approves nominal secret_entropy_bits_score values inside [64, 256] bits', () => {
    const ok = evaluateSecretEntropyBits({ entityKey: 'vault-101', observedMetric: 160.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 256 and rejects negative inputs', () => {
    const over = evaluateSecretEntropyBits({ entityKey: 'vault-102', observedMetric: 304.0 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateSecretEntropyBits({ entityKey: '', observedMetric: 160.0 })).toThrow('entityKey');
    expect(() => evaluateSecretEntropyBits({ entityKey: 'vault-103', observedMetric: -1 })).toThrow('secret_entropy_bits_score');
  });
});
