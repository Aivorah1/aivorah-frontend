import { accountSubtitle } from '../accountLabels';

test.each([
  [{ role: 'student', grade: 'Grade 6' }, 'Student • Grade 6'],
  [{ role: 'student', grade: '4' }, 'Student • Grade 4'],
  [{ role: 'student' }, 'Student'],
  [{ role: 'parent', childrenCount: 2 }, 'Parent • 2 Children'],
  [{ role: 'parent', childrenCount: 1 }, 'Parent • 1 Child'],
  [{ role: 'parent' }, 'Parent'],
  [{ role: 'teacher', school: 'TSRA' }, 'Teacher • TSRA'],
  [{ role: 'teacher' }, 'Teacher'],
])('%j → %s', (account, expected) => {
  expect(accountSubtitle(account as any)).toBe(expected);
});
