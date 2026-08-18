import reducer, { resetTasks, setFilters } from '../src/store/tasksSlice';

jest.mock('../src/services/api', () => ({
  getErrorMessage: jest.fn(),
  taskApi: {},
}));

describe('task filter state', () => {
  it('merges filter changes without dropping other choices', () => {
    const initial = reducer(undefined, { type: 'init' });
    const withStatus = reducer(initial, setFilters({ status: 'pending' }));
    const withPriority = reducer(
      withStatus,
      setFilters({ priority: 'urgent' }),
    );
    expect(withPriority.filters).toMatchObject({
      status: 'pending',
      priority: 'urgent',
      sortBy: 'smart',
    });
  });

  it('returns to the assignment defaults', () => {
    const changed = reducer(
      undefined,
      setFilters({ status: 'completed', search: 'report' }),
    );
    expect(reducer(changed, resetTasks()).filters).toMatchObject({
      status: 'all',
      priority: 'all',
    });
  });
});
