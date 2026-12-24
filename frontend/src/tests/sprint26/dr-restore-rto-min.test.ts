import { checkDrRestoreRtoMin } from '../../modules/sprint26/dr-restore-rto-min';

describe('checkDrRestoreRtoMin', () => {
  it('passes valid dr_restore_rto_min_val readings within [5, 45] minutes', () => {
    const res = checkDrRestoreRtoMin({ targetId: 'backup-26-a', reading: 25.0 });
    expect(res.passed).toBe(true);
    expect(res.remainingBuffer).toBeGreaterThanOrEqual(0);
  });

  it('flags out-of-range readings above 45 and validates bounds', () => {
    expect(checkDrRestoreRtoMin({ targetId: 'backup-26-b', reading: 55.0 }).passed).toBe(false);
    expect(() => checkDrRestoreRtoMin({ targetId: '', reading: 25.0 })).toThrow('targetId');
    expect(() => checkDrRestoreRtoMin({ targetId: 'backup-26-c', reading: -2 })).toThrow('dr_restore_rto_min_val');
  });
});
