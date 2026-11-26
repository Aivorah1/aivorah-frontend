import React from 'react';
import ScreenLayout from '../../../components/common/ScreenLayout';
import Header from '../../../components/common/Header';
import MoreGrid from '../../../components/mobile/MoreGrid';
import { TEACHER_MORE_SECTIONS } from './teacherMoreSections';

/** Teacher More (mobile): exactly three sections and 13 shortcuts in the approved order. */
export default function TeacherMoreScreen() {
  return (
    <ScreenLayout>
      <Header title="More" />
      <MoreGrid testID="teacher-more" sections={TEACHER_MORE_SECTIONS} />
    </ScreenLayout>
  );
}
