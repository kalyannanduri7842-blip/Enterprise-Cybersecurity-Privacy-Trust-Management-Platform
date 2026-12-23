import { evaluateKeyRotationAge } from '../../modules/sprint25/key-rotation-age';

describe('evaluateKeyRotationAge', () => {
  it('approves nominal key_rotation_age_score values inside [1, 90] days', () => {
    const ok = evaluateKeyRotationAge({ entityKey: 'vault-101', observedMetric: 45.5 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 90 and rejects negative inputs', () => {
    const over = evaluateKeyRotationAge({ entityKey: 'vault-102', observedMetric: 112.25 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateKeyRotationAge({ entityKey: '', observedMetric: 45.5 })).toThrow('entityKey');
    expect(() => evaluateKeyRotationAge({ entityKey: 'vault-103', observedMetric: -1 })).toThrow('key_rotation_age_score');
  });
});
