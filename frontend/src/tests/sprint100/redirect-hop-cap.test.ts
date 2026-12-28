import { verifyRedirectHopCap } from '../../modules/sprint100/redirect-hop-cap';

describe('verifyRedirectHopCap', () => {
  it('passes valid redirect_hop_cap_val inside [0, 3] hops', () => {
    const res = verifyRedirectHopCap({ subjectId: 'ssrf-100-a', measured: 1.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 3 and invalid inputs', () => {
    expect(verifyRedirectHopCap({ subjectId: 'ssrf-100-b', measured: 7.0 }).passed).toBe(false);
    expect(() => verifyRedirectHopCap({ subjectId: '', measured: 1.5 })).toThrow('subjectId');
    expect(() => verifyRedirectHopCap({ subjectId: 'ssrf-100-c', measured: -3 })).toThrow('redirect_hop_cap_val');
  });
});
