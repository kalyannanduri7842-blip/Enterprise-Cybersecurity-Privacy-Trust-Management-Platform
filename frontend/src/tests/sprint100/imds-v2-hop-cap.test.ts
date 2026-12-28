import { verifyImdsV2HopCap } from '../../modules/sprint100/imds-v2-hop-cap';

describe('verifyImdsV2HopCap', () => {
  it('passes valid imds_v2_hop_cap_val inside [1, 1] hops', () => {
    const res = verifyImdsV2HopCap({ subjectId: 'ssrf-100-a', measured: 1.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 1 and invalid inputs', () => {
    expect(verifyImdsV2HopCap({ subjectId: 'ssrf-100-b', measured: 5.0 }).passed).toBe(false);
    expect(() => verifyImdsV2HopCap({ subjectId: '', measured: 1.0 })).toThrow('subjectId');
    expect(() => verifyImdsV2HopCap({ subjectId: 'ssrf-100-c', measured: -3 })).toThrow('imds_v2_hop_cap_val');
  });
});
