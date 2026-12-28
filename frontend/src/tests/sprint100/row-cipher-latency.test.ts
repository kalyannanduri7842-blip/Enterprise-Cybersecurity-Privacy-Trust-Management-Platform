import { verifyRowCipherLatency } from '../../modules/sprint100/row-cipher-latency';

describe('verifyRowCipherLatency', () => {
  it('passes valid row_cipher_latency_val inside [0.1, 4] ms', () => {
    const res = verifyRowCipherLatency({ subjectId: 'db-100-a', measured: 2.05 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 4 and invalid inputs', () => {
    expect(verifyRowCipherLatency({ subjectId: 'db-100-b', measured: 8.0 }).passed).toBe(false);
    expect(() => verifyRowCipherLatency({ subjectId: '', measured: 2.05 })).toThrow('subjectId');
    expect(() => verifyRowCipherLatency({ subjectId: 'db-100-c', measured: -3 })).toThrow('row_cipher_latency_val');
  });
});
