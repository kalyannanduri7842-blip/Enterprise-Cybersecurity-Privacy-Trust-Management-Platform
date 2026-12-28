import { verifyBaseImageAgeD } from '../../modules/sprint100/base-image-age-d';

describe('verifyBaseImageAgeD', () => {
  it('passes valid base_image_age_d_val inside [1, 14] days', () => {
    const res = verifyBaseImageAgeD({ subjectId: 'vuln-100-a', measured: 7.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 14 and invalid inputs', () => {
    expect(verifyBaseImageAgeD({ subjectId: 'vuln-100-b', measured: 18.0 }).passed).toBe(false);
    expect(() => verifyBaseImageAgeD({ subjectId: '', measured: 7.5 })).toThrow('subjectId');
    expect(() => verifyBaseImageAgeD({ subjectId: 'vuln-100-c', measured: -3 })).toThrow('base_image_age_d_val');
  });
});
