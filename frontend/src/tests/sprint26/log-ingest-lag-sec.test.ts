import { checkLogIngestLagSec } from '../../modules/sprint26/log-ingest-lag-sec';

describe('checkLogIngestLagSec', () => {
  it('passes valid log_ingest_lag_sec_val readings within [0, 15] seconds', () => {
    const res = checkLogIngestLagSec({ targetId: 'siem-26-a', reading: 7.5 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 15 and validates bounds', () => {
    expect(checkLogIngestLagSec({ targetId: 'siem-26-b', reading: 19.0 }).passed).toBe(false);
    expect(() => checkLogIngestLagSec({ targetId: '', reading: 7.5 })).toThrow('targetId');
    expect(() => checkLogIngestLagSec({ targetId: 'siem-26-c', reading: -2 })).toThrow('log_ingest_lag_sec_val');
  });
});
