import {
  normalizeTags,
  validateAuthDraft,
  validateTaskDraft,
} from '../src/utils/validation';

describe('form validation', () => {
  it('enforces strong registration credentials', () => {
    expect(
      validateAuthDraft({
        registerMode: true,
        name: 'A',
        email: 'invalid',
        password: 'password',
        confirmPassword: 'different',
      }),
    ).toMatchObject({
      name: expect.any(String),
      email: expect.any(String),
      password: expect.any(String),
    });
  });

  it('normalizes and de-duplicates comma-separated tags', () => {
    expect(normalizeTags(' design, research, design,  ')).toEqual([
      'design',
      'research',
    ]);
  });

  it('rejects deadlines earlier than the scheduled time', () => {
    expect(
      validateTaskDraft({
        title: 'Ship assignment',
        description: '',
        scheduledAt: new Date('2026-08-18T12:00:00Z'),
        deadline: new Date('2026-08-18T11:00:00Z'),
        priority: 'high',
        category: 'Study',
        tags: 'react-native',
      }),
    ).toHaveProperty('deadline');
  });
});
