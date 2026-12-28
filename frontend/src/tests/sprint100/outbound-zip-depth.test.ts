import { verifyOutboundZipDepth } from '../../modules/sprint100/outbound-zip-depth';

describe('verifyOutboundZipDepth', () => {
  it('passes valid outbound_zip_depth_val inside [1, 4] levels', () => {
    const res = verifyOutboundZipDepth({ subjectId: 'dlp-100-a', measured: 2.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 4 and invalid inputs', () => {
    expect(verifyOutboundZipDepth({ subjectId: 'dlp-100-b', measured: 8.0 }).passed).toBe(false);
    expect(() => verifyOutboundZipDepth({ subjectId: '', measured: 2.5 })).toThrow('subjectId');
    expect(() => verifyOutboundZipDepth({ subjectId: 'dlp-100-c', measured: -3 })).toThrow('outbound_zip_depth_val');
  });
});
