import type { SavedAccount, SavedRole } from './accountVault';

export const ROLE_LABEL: Record<SavedRole, string> = { student: 'Student', teacher: 'Teacher', parent: 'Parent' };

/** MaterialCommunityIcons names for each role's badge. */
export const ROLE_ICON: Record<SavedRole, string> = {
  student: 'school-outline',
  teacher: 'human-male-board',
  parent: 'account-group-outline',
};

function gradeLabel(grade?: string): string | null {
  const g = String(grade || '').trim();
  if (!g) return null;
  return /^\d+$/.test(g) ? `Grade ${g}` : g;
}

/** "Student • Grade 6", "Parent • 2 Children", "Teacher • Hyderabad Public School". */
export function accountSubtitle(a: Pick<SavedAccount, 'role' | 'grade' | 'childrenCount' | 'school'>): string {
  const parts = [ROLE_LABEL[a.role]];
  if (a.role === 'student') {
    const g = gradeLabel(a.grade);
    if (g) parts.push(g);
  } else if (a.role === 'parent') {
    if (typeof a.childrenCount === 'number' && a.childrenCount > 0) {
      parts.push(`${a.childrenCount} ${a.childrenCount === 1 ? 'Child' : 'Children'}`);
    }
  } else if (a.school) {
    parts.push(a.school);
  }
  return parts.join(' • ');
}
