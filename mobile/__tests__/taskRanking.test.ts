import { calculateSmartScore } from '../src/utils/taskRanking';

const now = new Date('2026-08-17T12:00:00.000Z');
const base = {
  completed: false,
  scheduledAt: '2026-08-17T10:00:00.000Z',
  deadline: '2026-08-18T12:00:00.000Z',
};

describe('mobile smart sorting', () => {
  it('keeps completed work below active work', () => {
    expect(
      calculateSmartScore(
        { ...base, completed: true, priority: 'urgent' },
        now,
      ),
    ).toBe(-10_000);
  });

  it('gives higher priority tasks a higher score when dates match', () => {
    expect(
      calculateSmartScore({ ...base, priority: 'urgent' }, now),
    ).toBeGreaterThan(calculateSmartScore({ ...base, priority: 'low' }, now));
  });

  it('increases urgency after a deadline passes', () => {
    expect(
      calculateSmartScore(
        { ...base, priority: 'medium', deadline: '2026-08-17T11:00:00.000Z' },
        now,
      ),
    ).toBeGreaterThan(
      calculateSmartScore({ ...base, priority: 'medium' }, now),
    );
  });
});
