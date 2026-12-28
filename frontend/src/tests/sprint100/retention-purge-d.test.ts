import { verifyRetentionPurgeD } from '../../modules/sprint100/retention-purge-d';

describe('verifyRetentionPurgeD', () => {
  it('passes valid retention_purge_d_val inside [30, 365] days', () => {
    const res = verifyRetentionPurgeD({ subjectId: 'privacy-100-a', measured: 197.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 365 and invalid inputs', () => {
    expect(verifyRetentionPurgeD({ subjectId: 'privacy-100-b', measured: 448.75 }).passed).toBe(false);
    expect(() => verifyRetentionPurgeD({ subjectId: '', measured: 197.5 })).toThrow('subjectId');
    expect(() => verifyRetentionPurgeD({ subjectId: 'privacy-100-c', measured: -3 })).toThrow('retention_purge_d_val');
  });
});
