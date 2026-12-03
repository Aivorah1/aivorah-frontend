import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import ClassDetailScreen from '../ClassDetailScreen';

let mockRole = 'teacher';
jest.mock('../../../../context/AuthContext', () => ({ useAuth: () => ({ user: { role: mockRole, email: 'teacher@school.test' } }) }));
jest.mock('../../../../context/ThemeContext', () => ({ useTheme: () => ({ colors: { bgDark: '#fff', accentYellow: '#B8860B' } }) }));
jest.mock('../../../../components/common/Header', () => function MockHeader() { return null; });
jest.mock('../../../../components/common/ScreenLayout', () => ({ __esModule: true, default: ({ children }: any) => children }));
jest.mock('../../../class-portfolio/components/PortfolioFeed', () => ({
  __esModule: true,
  default: () => null,
  ClassPortfolioFeed: ({ studentId }: { studentId?: string }) => {
    const { Text } = require('react-native');
    return <Text>{studentId ? `Portfolio for ${studentId}` : 'Class portfolio'}</Text>;
  },
}));
jest.mock('../../../class-portfolio/hooks/usePortfolioPosts', () => ({
  usePortfolioPosts: () => ({ posts: [], loading: false, error: '' }),
}));
jest.mock('../../../class-portfolio/api/classPortfolioApi', () => ({
  fetchClassWorkspace: async () => ({
    students: [{ id: 's1', name: 'Asha', curriculum: 'CBSE' }],
    academicYear: '2026-27', assignmentCount: 4, completedAssignments: 2, learningOutcomes: [],
    skills: [], upcoming: [],
  }),
}));
jest.mock('../ClassResources', () => () => null);

const route = { params: { grade: 'Grade 6', section: 'B', label: 'Grade 6 B' } };

test('teacher: My Classes → class → Student Reports opens that class’s student reports', async () => {
  mockRole = 'teacher';
  const navigation = { navigate: jest.fn() };
  await render(<ClassDetailScreen navigation={navigation} route={route} />);
  await fireEvent.press(screen.getByTestId('class-student-reports'));
  expect(navigation.navigate).toHaveBeenCalledWith('TeacherStudentReport', expect.objectContaining({ grade: 'Grade 6', section: 'B' }));
});

test('students and parents do not see it', async () => {
  mockRole = 'parent';
  await render(<ClassDetailScreen navigation={{ navigate: jest.fn() }} route={route} />);
  expect(screen.queryByTestId('class-student-reports')).toBeNull();
});

test('the roster opens the selected student profile and tagged portfolio', async () => {
  mockRole = 'teacher';
  const navigation = { navigate: jest.fn() };
  await render(<ClassDetailScreen navigation={navigation} route={route} />);
  expect(await screen.findByText('2 of 4 assignments completed')).toBeTruthy();
  await fireEvent.press(screen.getByRole('tab', { name: 'Students' }));
  expect(await screen.findByText('Asha')).toBeTruthy();
  await fireEvent.press(screen.getByText('Student profile'));
  expect(navigation.navigate).toHaveBeenCalledWith('TeacherProgress', { grade: 'Grade 6', section: 'B', studentId: 's1' });
  await fireEvent.press(screen.getByText('Portfolio'));
  expect(screen.getByText('Portfolio for s1')).toBeTruthy();
});
