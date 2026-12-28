import { verifyQuestionnaireSla } from '../../modules/sprint100/questionnaire-sla';

describe('verifyQuestionnaireSla', () => {
  it('passes valid questionnaire_sla_val inside [1, 48] hours', () => {
    const res = verifyQuestionnaireSla({ subjectId: 'trust-100-a', measured: 24.5 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 48 and invalid inputs', () => {
    expect(verifyQuestionnaireSla({ subjectId: 'trust-100-b', measured: 59.75 }).passed).toBe(false);
    expect(() => verifyQuestionnaireSla({ subjectId: '', measured: 24.5 })).toThrow('subjectId');
    expect(() => verifyQuestionnaireSla({ subjectId: 'trust-100-c', measured: -3 })).toThrow('questionnaire_sla_val');
  });
});
