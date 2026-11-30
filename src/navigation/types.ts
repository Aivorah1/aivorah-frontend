import type { AgeGroup } from '../services/currentAffairsApi';

type ClassDetailParams = {
  grade: string;
  section: string;
  label: string;
  code: string;
  classTeacherEmail?: string | null;
  studentId?: string;
  studentName?: string;
} | undefined;

export type DrawerParamList = {
  SwitchAccount: undefined;
  Dashboard: undefined;
  Profile: undefined;
  LearningPaths: undefined;
  AICoach: undefined;
  AITeacher: undefined;
  Schedule: undefined;
  Timetable: { grade?: string; section?: string; label?: string } | undefined;
  Resources: undefined;
  Assignments: undefined;
  Challenges: undefined;
  Leaderboard: undefined;
  Progress: undefined;
  Rewards: undefined;
  HelpCenter: undefined;
  Settings: undefined;
  VideoLesson: { topic: string; grade: string } | undefined;
  VideoPlayer: { topic: string; grade: string } | undefined;
  NCERTChapters: undefined;
  SubjectTopics: { subject: string; curriculum: string; grade: string };
  SubjectSyllabus: { subject: string; curriculum: string; grade: string; chapterTitle?: string };
  ChapterExercises: { pdfFile: string; subject: string; curriculum: string; grade: string; chapterNo?: number; chapterTitle?: string };
  TeacherPublishedLearningPath: { curriculumId: string; title: string };
  LessonScreen: { subject: string; curriculum: string; grade: string; chapterTitle: string; chapterIndex: number; topicIndex: number };
  Learn5E: { topic: string; chapterId: number } | undefined;
  MathHelper: { topic: string; chapterId: number; unit: string; subject?: string; grade?: string; curriculum?: string };
  AIStoryteller: { topic: string; chapterId: number; unit: string; subject?: string; grade?: string; curriculum?: string };
  DrawingBuddy: { topic: string; chapterId: number; unit: string; subject?: string; grade?: string; curriculum?: string };
  WordWizard: { topic: string; chapterId: number; unit: string } | undefined;
  Quiz: { topic: string; grade: string; subject: string; curriculum?: string };
  WorldAndYou: { tab?: 'gk' | 'news' } | undefined;
  TopicLesson: { topic: string; grade: string; subject: string; curriculum?: string };
  BhagavathaStories: { fromMore?: boolean } | undefined;
  StoryReader: { storyId: string; storyTitle: string };
  ReadAloud: undefined;
  DailyHabits: { fromMore?: boolean } | undefined;
  Subscription: undefined;
  Messages: undefined;
  Announcements: { openId?: string } | undefined;
  CurrentAffairs: undefined;
  CurrentAffairsStory: { storyId: string; ageGroup?: AgeGroup };
  CurrentAffairsQuiz: { ageGroup?: AgeGroup } | undefined;
  StudentAttendance: undefined;
  MyClasses: undefined;
  ClassDetail: ClassDetailParams;
  MathLesson: undefined;
  /** Android / iOS Student More tab. */
  StudentMore: undefined;
};

export type ParentDrawerParamList = {
  SwitchAccount: undefined;
  ParentDashboard: { childId?: string } | undefined;
  ParentStudentView: { childData: any } | undefined;
  ParentProfile: undefined;
  ParentMyKids: undefined;
  ParentSchedule: { childId?: string } | undefined;
  ParentLearning: { childId?: string } | undefined;
  ParentAssignments: undefined;
  ParentChallenges: undefined;
  ParentLeaderboard: undefined;
  ParentProgress: { childId?: string } | undefined;
  ParentAIReports: undefined;
  ParentControls: undefined;
  ParentSettings: undefined;
  ParentHelp: undefined;
  ParentMessages: undefined;
  ParentDailyTasks: undefined;
  ParentSubscription: undefined;
  ParentAnnouncements: { openId?: string } | undefined;
  ParentAttendance: { childId?: string } | undefined;
  MyClasses: undefined;
  ClassDetail: ClassDetailParams;
  Timetable: undefined;
  Resources: undefined;
  Channels: undefined;
  /** Android / iOS Parent More tab. */
  ParentMore: undefined;
};

export type TeacherDrawerParamList = {
  SwitchAccount: undefined;
  TeacherDashboard: undefined;
  TeacherStudents: undefined;
  // assignWorksheet: Prepare Worksheet > Assign opens the Upload Worksheet flow with that document.
  TeacherAssignments: { assignWorksheet?: { id: string; title: string; nonce: number } } | undefined;
  TeacherPrepareWorksheet: { openId?: string; nonce?: number } | undefined;
  TeacherChallenges: undefined;
  TeacherSchedule: undefined;
  TeacherProgress: undefined;
  TeacherLearningPaths: undefined;
  TeacherCurriculumLearningPath: undefined;
  TeacherClassLearningPaths: { curriculumId?: string } | undefined;
  TeacherSubjectEditor: { curriculum: string; grade: string; subject: string };
  TeacherAchievements: undefined;
  TeacherVideoLibrary: undefined;
  TeacherHelp: undefined;
  TeacherSettings: undefined;
  TeacherMessages: undefined;
  ProjectDetails: undefined;
  TeacherAnnouncements: { openId?: string } | undefined;
  AnnouncementManager: { openComposer?: boolean; statusTab?: 'all' | 'published' | 'scheduled' | 'draft' | 'archived' } | undefined;
  MyClasses: undefined;
  ClassDetail: ClassDetailParams;
  TeacherAttendance: { grade?: string; section?: string; date?: string } | undefined;
  Timetable: undefined;
  Resources: undefined;
  TeacherStudentReport: undefined;
  TeacherPortfolio: undefined;
  Channels: undefined;
  /** Android / iOS Teacher More tab. */
  TeacherMore: undefined;
};
