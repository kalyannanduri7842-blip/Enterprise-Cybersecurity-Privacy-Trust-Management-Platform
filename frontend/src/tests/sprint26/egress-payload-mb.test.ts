import { checkEgressPayloadMb } from '../../modules/sprint26/egress-payload-mb';

describe('checkEgressPayloadMb', () => {
  it('passes valid egress_payload_mb_val readings within [0, 10000] rows', () => {
    const res = checkEgressPayloadMb({ targetId: 'dlp-26-a', reading: 5000.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 10000 and validates bounds', () => {
    expect(checkEgressPayloadMb({ targetId: 'dlp-26-b', reading: 12500.0 }).passed).toBe(false);
    expect(() => checkEgressPayloadMb({ targetId: '', reading: 5000.0 })).toThrow('targetId');
    expect(() => checkEgressPayloadMb({ targetId: 'dlp-26-c', reading: -2 })).toThrow('egress_payload_mb_val');
  });
});
