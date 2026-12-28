import { verifyHikariSslVerify } from '../../modules/sprint100/hikari-ssl-verify';

describe('verifyHikariSslVerify', () => {
  it('passes valid hikari_ssl_verify_val inside [100, 100] pct', () => {
    const res = verifyHikariSslVerify({ subjectId: 'db-100-a', measured: 100.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 100 and invalid inputs', () => {
    expect(verifyHikariSslVerify({ subjectId: 'db-100-b', measured: 104.0 }).passed).toBe(false);
    expect(() => verifyHikariSslVerify({ subjectId: '', measured: 100.0 })).toThrow('subjectId');
    expect(() => verifyHikariSslVerify({ subjectId: 'db-100-c', measured: -3 })).toThrow('hikari_ssl_verify_val');
  });
});
