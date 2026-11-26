import React from 'react';
import ScreenLayout from '../../../components/common/ScreenLayout';
import Header from '../../../components/common/Header';
import MoreGrid from '../../../components/mobile/MoreGrid';
import { PARENT_MORE_SECTIONS } from './parentMoreSections';

/** Parent More (mobile): 12 cards under three headings; two columns on phones, up to four on tablets. */
export default function ParentMoreScreen() {
  return (
    <ScreenLayout>
      <Header title="More" />
      <MoreGrid testID="parent-more" sections={PARENT_MORE_SECTIONS} phoneCols={2} maxCols={4} />
    </ScreenLayout>
  );
}
