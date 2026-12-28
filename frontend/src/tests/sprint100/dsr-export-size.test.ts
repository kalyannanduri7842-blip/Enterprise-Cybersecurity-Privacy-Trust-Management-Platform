import { verifyDsrExportSize } from '../../modules/sprint100/dsr-export-size';

describe('verifyDsrExportSize', () => {
  it('passes valid dsr_export_size_val inside [1, 60] minutes', () => {
    const res = verifyDsrExportSize({ subjectId: 'privacy-100-a', measured: 30.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 60 and invalid inputs', () => {
    expect(verifyDsrExportSize({ subjectId: 'privacy-100-b', measured: 74.75 }).passed).toBe(false);
    expect(() => verifyDsrExportSize({ subjectId: '', measured: 30.5 })).toThrow('subjectId');
    expect(() => verifyDsrExportSize({ subjectId: 'privacy-100-c', measured: -3 })).toThrow('dsr_export_size_val');
  });
});
