import { evaluateDevicePostureScore } from '../../modules/sprint25/device-posture-score';

describe('evaluateDevicePostureScore', () => {
  it('approves nominal device_posture_score_score values inside [85, 100] score', () => {
    const ok = evaluateDevicePostureScore({ entityKey: 'zerotrust-101', observedMetric: 92.5 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-bounds readings above 100 and rejects negative inputs', () => {
    const over = evaluateDevicePostureScore({ entityKey: 'zerotrust-102', observedMetric: 105.0 });
    expect(over.compliant).toBe(false);
    expect(() => evaluateDevicePostureScore({ entityKey: '', observedMetric: 92.5 })).toThrow('entityKey');
    expect(() => evaluateDevicePostureScore({ entityKey: 'zerotrust-103', observedMetric: -1 })).toThrow('device_posture_score_score');
  });
});
