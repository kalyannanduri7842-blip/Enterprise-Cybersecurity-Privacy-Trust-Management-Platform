import { verifyUrlSandboxMs } from '../../modules/sprint100/url-sandbox-ms';

describe('verifyUrlSandboxMs', () => {
  it('passes valid url_sandbox_ms_val inside [10, 450] ms', () => {
    const res = verifyUrlSandboxMs({ subjectId: 'phishing-100-a', measured: 230.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 450 and invalid inputs', () => {
    expect(verifyUrlSandboxMs({ subjectId: 'phishing-100-b', measured: 560.0 }).passed).toBe(false);
    expect(() => verifyUrlSandboxMs({ subjectId: '', measured: 230.0 })).toThrow('subjectId');
    expect(() => verifyUrlSandboxMs({ subjectId: 'phishing-100-c', measured: -3 })).toThrow('url_sandbox_ms_val');
  });
});
