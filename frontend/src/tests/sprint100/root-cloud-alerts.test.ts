import { verifyRootCloudAlerts } from '../../modules/sprint100/root-cloud-alerts';

describe('verifyRootCloudAlerts', () => {
  it('passes valid root_cloud_alerts_val inside [1, 30] seconds', () => {
    const res = verifyRootCloudAlerts({ subjectId: 'siem-100-a', measured: 15.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 30 and invalid inputs', () => {
    expect(verifyRootCloudAlerts({ subjectId: 'siem-100-b', measured: 37.25 }).passed).toBe(false);
    expect(() => verifyRootCloudAlerts({ subjectId: '', measured: 15.5 })).toThrow('subjectId');
    expect(() => verifyRootCloudAlerts({ subjectId: 'siem-100-c', measured: -3 })).toThrow('root_cloud_alerts_val');
  });
});
