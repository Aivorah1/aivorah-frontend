import React from 'react';
import ScreenLayout from '../../../components/common/ScreenLayout';
import Header from '../../../components/common/Header';
import MoreGrid from '../../../components/mobile/MoreGrid';
import { MORE_SECTIONS } from './moreSections';

/** Student More (mobile): exactly three sections and 15 shortcuts in the approved order. */
export default function StudentMoreScreen() {
  return (
    <ScreenLayout>
      <Header title="More" />
      <MoreGrid testID="student-more" sections={MORE_SECTIONS} />
    </ScreenLayout>
  );
}
