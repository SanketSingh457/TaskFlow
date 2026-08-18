import { getDueLabel, isOverdue } from '../src/utils/date';

const now = new Date('2026-08-17T12:00:00.000Z');

describe('due date presentation', () => {
  it('shows nearby deadlines in minutes', () => {
    expect(getDueLabel('2026-08-17T12:30:00.000Z', false, now)).toBe(
      'Due in 30m',
    );
  });

  it('shows overdue age and never marks completed tasks overdue', () => {
    expect(getDueLabel('2026-08-17T10:00:00.000Z', false, now)).toBe(
      '2h overdue',
    );
    expect(isOverdue('2020-01-01T00:00:00.000Z', true)).toBe(false);
  });

  it('labels completed work consistently', () => {
    expect(getDueLabel('2020-01-01T00:00:00.000Z', true, now)).toBe(
      'Completed',
    );
  });
});
