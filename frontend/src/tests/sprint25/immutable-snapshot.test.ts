import { evaluateImmutableSnapshot } from '../../modules/sprint25/immutable-snapshot';

describe('evaluateImmutableSnapshot', () => {
  it('approves nominal immutable_snapshot_score values inside [1, 24] hours_old', () => {
    const ok = evaluateImmutableSnapshot({ entityKey: 'backup-101', observedMetric: 12.5 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 24 and rejects negative inputs', () => {
    const over = evaluateImmutableSnapshot({ entityKey: 'backup-102', observedMetric: 29.75 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateImmutableSnapshot({ entityKey: '', observedMetric: 12.5 })).toThrow('entityKey');
    expect(() => evaluateImmutableSnapshot({ entityKey: 'backup-103', observedMetric: -1 })).toThrow('immutable_snapshot_score');
  });
});
