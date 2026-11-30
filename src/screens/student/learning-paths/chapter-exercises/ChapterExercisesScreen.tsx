/**
 * ChapterExercisesScreen - the questions printed at the end of a textbook chapter, opened from the chapter card
 * once every topic of the chapter is done. Headings, numbering, options and sub-parts are the book's own; the
 * student types (or picks) an answer and Aivorah checks it against the chapter.
 * Data: aivorah-learning-paths-service GET /chapter-exercises/:pdfFile, POST /chapter-exercises/:pdfFile/check.
 */
import React, { useMemo, type ReactNode } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import ActivityIndicator from '../../../../components/common/AivorahLoader';
import Header from '../../../../components/common/Header';
import ScreenLayout from '../../../../components/common/ScreenLayout';
import { useTheme } from '../../../../context/ThemeContext';
import { makeStyles } from './styles';
import { useChapterExercises } from './hooks/useChapterExercises';
import ExerciseQuestion from './components/ExerciseQuestion';
import type { ChapterExercisesParams } from './types';

export default function ChapterExercisesScreen({ navigation, route }: any) {
  const params = (route?.params || {}) as ChapterExercisesParams;
  const { pdfFile, subject, grade, curriculum } = params;
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { data, loading, error, answers, checks, check, retry } = useChapterExercises(pdfFile);

  const chapterNo = data?.chapterNo ?? params.chapterNo;
  const chapterTitle = data?.chapterTitle ?? params.chapterTitle ?? '';
  const title = chapterNo ? `Chapter ${chapterNo} exercises` : 'Chapter exercises';
  const back = () => navigation.navigate('SubjectSyllabus', { subject, grade, curriculum, chapterTitle: params.chapterTitle });
  const total = data?.sections.reduce((n, s) => n + s.questions.length, 0) ?? 0;
  const answered = data ? data.sections.reduce((n, s, si) => n + s.questions.filter((q) =>
    Object.keys(answers).some((k) => k === `${si}:${q.number}` || k.startsWith(`${si}:${q.number}(`))).length, 0) : 0;

  const body = (mobileTitle?: ReactNode) => {
    if (loading) return <View style={styles.center}><ActivityIndicator color={colors.primary} /></View>;
    if (error || !data) {
      return (
        <View style={styles.center} testID={error?.notReady ? 'exercises-not-ready' : 'exercises-error'}>
          <Feather name={error?.notReady ? 'book' : 'alert-circle'} size={34} color={colors.textMuted} />
          <Text style={[styles.emptyText, { color: colors.textMuted }]}>{error?.message || 'Could not load the exercises.'}</Text>
          {!error?.notReady && (
            <TouchableOpacity style={[styles.btn, { backgroundColor: colors.primary }]} onPress={retry}>
              <Text style={styles.btnText}>Try again</Text>
            </TouchableOpacity>
          )}
        </View>
      );
    }
    return (
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {mobileTitle}
        <View style={[styles.intro, { borderColor: colors.borderColor, backgroundColor: colors.cardDark }]}>
          <Text style={[styles.introTitle, { color: colors.textMain }]}>
            {chapterTitle ? `Chapter ${chapterNo}: ${chapterTitle}` : title}
          </Text>
          <Text style={[styles.meta, { color: colors.textMuted }]}>
            The questions from the end of this chapter in your NCERT textbook{data.pageFrom ? ` (pages ${data.pageFrom}${data.pageTo && data.pageTo !== data.pageFrom ? `-${data.pageTo}` : ''} of the chapter)` : ''}. Write your answer and Aivorah will check it.
          </Text>
          <Text testID="exercises-progress" style={[styles.meta, { color: colors.textMuted }]}>{answered} of {total} answered</Text>
        </View>
        {data.sections.map((s, si) => (
          <View key={`${si}-${s.heading}`} style={{ gap: 10 }}>
            <View style={styles.sectionHead}>
              <Text style={[styles.sectionTitle, { color: colors.textMain }]}>{s.heading}</Text>
              {!!s.instructions && <Text style={[styles.meta, { color: colors.textMuted }]}>{s.instructions}</Text>}
            </View>
            {s.questions.map((q) => (
              <ExerciseQuestion
                key={`${si}-${q.number}`}
                sectionIndex={si}
                q={q}
                subject={data.subject}
                colors={colors}
                isDark={isDark}
                styles={styles}
                answers={answers}
                checks={checks}
                onCheck={check}
              />
            ))}
          </View>
        ))}
      </ScrollView>
    );
  };

  return (
    <ScreenLayout>
      <View style={styles.screen}>
        <Header
          title={title}
          subtitle={`${subject} · ${curriculum} · ${grade}`}
          showBack
          onBack={back}
          onMenuPress={() => navigation.openDrawer()}
          renderContent={(mobileTitle) => body(mobileTitle)}
        />
      </View>
    </ScreenLayout>
  );
}
