/** Teacher workspace and student/family portfolio for one grade and section. */
import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, TextInput, useWindowDimensions } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useAuth } from '../../../context/AuthContext';
import Header from '../../../components/common/Header';
import ScreenLayout from '../../../components/common/ScreenLayout';
import { useTheme } from '../../../context/ThemeContext';
import { fonts, type AppColors } from '../../../theme';
import PortfolioFeed, { ClassPortfolioFeed } from '../../class-portfolio/components/PortfolioFeed';
import { usePortfolioPosts } from '../../class-portfolio/hooks/usePortfolioPosts';
import { fetchClassWorkspace, type ClassWorkspace } from '../../class-portfolio/api/classPortfolioApi';
import ClassResources from './ClassResources';

const tabs = [
  ['overview', 'Overview', 'home'], ['feed', 'Class Feed', 'message-square'], ['students', 'Students', 'users'],
  ['evidence', 'Learning Evidence', 'layers'], ['resources', 'Resources', 'folder'], ['reports', 'Reports', 'bar-chart-2'],
] as const;
type ClassTab = typeof tabs[number][0];
type Icon = React.ComponentProps<typeof Feather>['name'];

export default function ClassDetailScreen({ navigation, route }: any) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { grade, section, label, code, classTeacherEmail, postId } = route?.params || {};
  const { user } = useAuth();
  const isTeacher = user?.role === 'teacher';

  return (
    <ScreenLayout>
      <View style={styles.screen}>
        <Header title={label || [grade, section].filter(Boolean).join(' ') || 'Class'} subtitle={isTeacher ? undefined : code || ''} onMenuPress={() => navigation?.openDrawer?.()} />
        {isTeacher && grade ? (
          <TeacherClassWorkspace key={JSON.stringify([grade, section, postId, user?.email])}
            grade={grade} section={section || ''} label={label || [grade, section].filter(Boolean).join(' ')}
            email={user?.email || ''} classTeacherEmail={classTeacherEmail} postId={postId}
            navigation={navigation} colors={colors} styles={styles}
          />
        ) : <PortfolioFeed grade={grade} section={section} classTeacherEmail={classTeacherEmail} initialOpenPostId={postId} />}
      </View>
    </ScreenLayout>
  );
}

function TeacherClassWorkspace({ grade, section, label, email, classTeacherEmail, postId, navigation, colors, styles }: {
  grade: string; section: string; label: string; email: string; classTeacherEmail?: string; postId?: string;
  navigation: any; colors: AppColors; styles: ReturnType<typeof makeStyles>;
}) {
  const { width } = useWindowDimensions();
  const wide = width >= 1120;
  const [tab, setTab] = useState<ClassTab>(postId ? 'feed' : 'overview');
  const [data, setData] = useState<ClassWorkspace>();
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const [search, setSearch] = useState('');
  const [portfolioStudent, setPortfolioStudent] = useState<ClassWorkspace['students'][number]>();
  const [evidenceFilter, setEvidenceFilter] = useState<'all' | 'project' | 'achievement'>('all');
  const model = usePortfolioPosts(grade, section, email);

  useEffect(() => navigation?.addListener?.('focus', () => setRevision((n) => n + 1)), [navigation]);

  useEffect(() => {
    if (!email) return;
    let active = true;
    fetchClassWorkspace(grade, section)
      .then((workspace) => { if (active) { setData(workspace); setError(''); } })
      .catch((err) => { if (active) setError(err.message || 'Could not load the class.'); });
    return () => { active = false; };
  }, [email, grade, section, revision]);

  function goTo(screen: string, params = {}) {
    navigation?.navigate?.(screen, { grade, section, ...params });
  }
  const openReports = () => goTo('TeacherStudentReport');
  const feedProps = { grade, section, classTeacherEmail, model, workspace: data };
  const published = model.posts.filter((post) => post.status === 'published');
  const query = search.trim().toLowerCase();
  const roster = data?.students.filter((student) => student.name.toLowerCase().includes(query)) || [];
  function openEvidence(kind: 'project' | 'achievement') {
    setEvidenceFilter(kind);
    setTab('evidence');
  }
  const metrics = [
    { label: 'Students', icon: 'users', value: data?.students.length, tint: colors.accentYellow, onPress: () => setTab('students') },
    { label: 'Assignments', icon: 'clipboard', value: data?.assignmentCount, tint: colors.accentBlue, onPress: () => goTo('TeacherAssignments') },
    { label: 'Projects', icon: 'layers', value: model.loading || model.error ? undefined : published.filter((post) => post.kind === 'project').length, tint: colors.accentGreen, onPress: () => openEvidence('project') },
    { label: 'Achievements', icon: 'award', value: model.loading || model.error ? undefined : published.filter((post) => post.kind === 'achievement').length, tint: colors.accentBlue, onPress: () => openEvidence('achievement') },
  ] as const;

  function action(title: string, icon: Icon, onPress: () => void, testID?: string) {
    return <TouchableOpacity key={title} testID={testID} style={styles.reportsBtn} onPress={onPress} accessibilityRole="button">
      <Feather name={icon} size={15} color={colors.accentYellow} />
      <Text style={styles.reportsText}>{title}</Text>
    </TouchableOpacity>;
  }
  const rosterStatus = error
    ? <View style={styles.wrap}><Text style={styles.muted}>{error}</Text>{action('Retry', 'refresh-cw', () => setRevision((n) => n + 1))}</View>
    : !data ? <Text style={styles.muted}>Loading class…</Text> : null;

  return <>
    <View style={styles.navigation}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabsScroll} contentContainerStyle={styles.tabs}>
        {tabs.map(([key, title, icon]) => (
          <TouchableOpacity key={key} style={[styles.tab, tab === key && styles.tabActive]} accessibilityRole="tab" accessibilityLabel={title} accessibilityState={{ selected: tab === key }}
            onPress={() => { setTab(key); setPortfolioStudent(undefined); setEvidenceFilter('all'); }}>
            <Feather name={icon} size={15} color={tab === key ? colors.onPrimary : colors.textMuted} />
            <Text style={[styles.tabText, tab === key && { color: colors.onPrimary }]}>{title}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      {action('Student Reports', 'file-text', openReports, 'class-student-reports')}
    </View>
    {tab === 'overview' && (
      <ScrollView style={styles.screen} contentContainerStyle={styles.page}>
        <View style={styles.hero}>
          <View style={styles.heroIcon}><Feather name="book-open" size={28} color={colors.accentBlue} /></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroTitle}>{label}</Text>
            <Text style={styles.muted}>{[data && `${data.students.length} students`, data?.academicYear && `Academic year ${data.academicYear}`].filter(Boolean).join('  ·  ') || 'Classroom'}</Text>
          </View>
        </View>
        {rosterStatus}
        <View style={styles.wrap}>
          {metrics.map(({ label: metric, value, tint, icon, onPress }) => (
            <TouchableOpacity key={metric} style={[styles.metric, { backgroundColor: tint + '12', borderColor: tint + '45' }]} onPress={onPress} accessibilityRole="button">
              <View style={[styles.metricIcon, { backgroundColor: tint + '20' }]}><Feather name={icon} size={19} color={tint} /></View>
              <View><Text style={styles.metricValue}>{value ?? '—'}</Text><Text style={styles.muted}>{metric}</Text></View>
            </TouchableOpacity>
          ))}
        </View>
        <View style={[styles.overviewColumns, wide && { flexDirection: 'row' }]}>
          <View style={wide ? { flex: 2, minWidth: 0 } : undefined}>
            <ClassPortfolioFeed key="overview" {...feedProps} variant="overview" />
          </View>
          <View style={wide ? { flex: 1, gap: 12, minWidth: 0 } : { gap: 12 }}>
            <View style={styles.panel}>
              <Text style={styles.heading}>Upcoming class actions</Text>
              {data && data.upcoming.length === 0 && <Text style={styles.muted}>No upcoming class actions.</Text>}
              {data?.upcoming.slice(0, 5).map((item) => (
                <TouchableOpacity key={item.id} style={styles.line} accessibilityRole="button"
                  onPress={() => item.type === 'assignment' ? goTo('TeacherAssignments') : goTo('TeacherSchedule')}>
                  <Feather name={item.type === 'assignment' ? 'clipboard' : 'calendar'} size={17} color={colors.accentYellow} />
                  <View style={{ flex: 1 }}><Text style={styles.itemTitle}>{item.title}</Text><Text style={styles.muted}>{new Date(`${item.date}T12:00:00`).toLocaleDateString()}{item.time ? ` · ${item.time}` : ''}</Text></View>
                  <Feather name="chevron-right" size={15} color={colors.textMuted} />
                </TouchableOpacity>
              ))}
              {action('Open schedule', 'calendar', () => goTo('TeacherSchedule'))}
            </View>
            <View style={styles.panel}>
              <Text style={styles.heading}>Quick actions</Text>
              <View style={styles.wrap}>
                {action('Create Assignment', 'edit-3', () => goTo('TeacherAssignments', { openNew: true }))}
                {action('Class Resources', 'folder', () => setTab('resources'))}
                {action('Record Attendance', 'check-square', () => goTo('TeacherAttendance'))}
                {action('View Reports', 'bar-chart-2', () => setTab('reports'))}
              </View>
            </View>
            {data && <View style={styles.panel}>
              <Text style={styles.heading}>Class insights</Text>
              <Text style={styles.itemTitle}>{data.completedAssignments} of {data.assignmentCount} assignments completed</Text>
              <Text style={styles.muted}>{new Set(published.flatMap((post) => post.tags.map((tag) => tag.studentId)).filter((id) => data.students.some((student) => student.id === id))).size} students tagged in published posts</Text>
            </View>}
          </View>
        </View>
      </ScrollView>
    )}
    {tab === 'feed' && <ClassPortfolioFeed key="feed" {...feedProps} initialOpenPostId={postId} />}
    {tab === 'students' && (portfolioStudent ? (
      <View style={styles.screen}>
        <View style={styles.sectionBar}>
          {action('Back to students', 'arrow-left', () => setPortfolioStudent(undefined))}
          <Text style={styles.heading}>{portfolioStudent.name}’s portfolio</Text>
        </View>
        <ClassPortfolioFeed key={portfolioStudent.id} {...feedProps} studentId={portfolioStudent.id} />
      </View>
    ) : (
      <ScrollView style={styles.screen} contentContainerStyle={styles.page}>
        <View style={styles.sectionBar}><Text style={styles.heading}>Class roster</Text></View>
        <TextInput style={styles.search} placeholder="Search students" placeholderTextColor={colors.textMuted} value={search} onChangeText={setSearch} />
        {rosterStatus}
        {data && roster.length === 0 && <Text style={styles.muted}>{query ? 'No students match your search.' : 'No students enrolled in this class.'}</Text>}
        {roster.map((student) => (
          <View key={student.id} style={[styles.panel, styles.rosterRow]}>
            <View style={styles.metricIcon}><Text style={styles.itemTitle}>{student.name.charAt(0).toUpperCase()}</Text></View>
            <View style={{ flex: 1, minWidth: 100 }}><Text style={styles.itemTitle}>{student.name}</Text>{!!student.curriculum && <Text style={styles.muted}>{student.curriculum}</Text>}</View>
            {action('Student profile', 'user', () => goTo('TeacherProgress', { studentId: student.id }))}
            {action('Portfolio', 'image', () => setPortfolioStudent(student))}
          </View>
        ))}
      </ScrollView>
    ))}
    {tab === 'evidence' && <View style={styles.screen}>
      {!!data?.skills.length && <View style={styles.sectionBar}><Text style={styles.heading}>Class skills</Text><Text style={styles.muted}>{data.skills.join(' · ')}</Text></View>}
      <ClassPortfolioFeed key={evidenceFilter} {...feedProps} variant="evidence" initialKindFilter={evidenceFilter} />
    </View>}
    {tab === 'resources' && <ClassResources grade={grade} section={section} curricula={data?.students.map((student) => student.curriculum).filter((value): value is string => !!value) || []} onManage={() => goTo('Resources')} />}
    {tab === 'reports' && <ScrollView style={styles.screen} contentContainerStyle={styles.page}>
      <View style={styles.panel}>
        <Text style={styles.heading}>Class reports</Text>
        <Text style={styles.muted}>View marks, report cards and individual learning progress.</Text>
        <View style={styles.wrap}>
          {action('Student Reports', 'file-text', openReports)}
          {action('Student Progress', 'trending-up', () => goTo('TeacherProgress'))}
        </View>
      </View>
    </ScrollView>}
  </>;
}

function makeStyles(colors: AppColors) {
  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.bgDark },
    navigation: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', padding: 12, gap: 8, borderBottomWidth: 1, borderColor: colors.borderColor },
    tabsScroll: { flexGrow: 1, flexBasis: 630, flexShrink: 1 },
    tabs: { flexDirection: 'row', gap: 5, alignItems: 'center' },
    tab: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 11, paddingVertical: 9, borderRadius: 9 },
    tabActive: { backgroundColor: colors.accentYellow },
    tabText: { fontSize: 13, fontWeight: '700', color: colors.textMain },
    reportsBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', borderWidth: 1, borderColor: colors.borderColor, borderRadius: 9, paddingHorizontal: 10, paddingVertical: 8 },
    reportsText: { fontSize: 13, fontWeight: '700', color: colors.textMain },
    page: { width: '100%', maxWidth: 1420, alignSelf: 'center', padding: 16, paddingBottom: 35, gap: 12 },
    hero: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 18, borderRadius: 14, backgroundColor: colors.accentBlue + '13', borderWidth: 1, borderColor: colors.accentBlue + '35' },
    heroIcon: { width: 66, height: 60, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.accentBlue + '22' },
    heroTitle: { fontFamily: fonts.serif, fontSize: 30, fontWeight: '800', color: colors.textHeading },
    muted: { color: colors.textMuted, fontSize: 13, lineHeight: 19 },
    wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
    metric: { flexGrow: 1, flexBasis: 146, flexDirection: 'row', gap: 10, alignItems: 'center', borderWidth: 1, borderRadius: 12, padding: 10 },
    metricIcon: { width: 39, height: 39, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: colors.accentYellow + '20' },
    metricValue: { fontFamily: fonts.serif, fontSize: 22, fontWeight: '800', color: colors.textHeading },
    overviewColumns: { gap: 12, alignItems: 'stretch' },
    panel: { padding: 14, gap: 10, backgroundColor: colors.cardDark, borderRadius: 12, borderWidth: 1, borderColor: colors.borderColor },
    heading: { fontFamily: fonts.serif, fontSize: 19, fontWeight: '800', color: colors.textHeading },
    itemTitle: { fontSize: 14, fontWeight: '700', color: colors.textMain },
    line: { flexDirection: 'row', gap: 9, alignItems: 'center', borderTopWidth: 1, borderTopColor: colors.borderColor, paddingTop: 8 },
    rosterRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
    sectionBar: { paddingHorizontal: 16, paddingTop: 12, flexDirection: 'row', flexWrap: 'wrap', gap: 10, alignItems: 'center' },
    search: { backgroundColor: colors.cardDark, color: colors.textMain, padding: 12, borderWidth: 1, borderColor: colors.borderColor, borderRadius: 9 },
  });
}
