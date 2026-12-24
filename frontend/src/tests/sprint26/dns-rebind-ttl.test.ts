import { checkDnsRebindTtl } from '../../modules/sprint26/dns-rebind-ttl';

describe('checkDnsRebindTtl', () => {
  it('passes valid dns_rebind_ttl_val readings within [0, 0] leaks', () => {
    const res = checkDnsRebindTtl({ targetId: 'ssrf-26-a', reading: 0.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 0 and validates bounds', () => {
    expect(checkDnsRebindTtl({ targetId: 'ssrf-26-b', reading: 4.0 }).passed).toBe(false);
    expect(() => checkDnsRebindTtl({ targetId: '', reading: 0.0 })).toThrow('targetId');
    expect(() => checkDnsRebindTtl({ targetId: 'ssrf-26-c', reading: -2 })).toThrow('dns_rebind_ttl_val');
  });
});
