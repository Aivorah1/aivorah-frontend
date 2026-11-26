import React from 'react';
import ScreenLayout from '../../../components/common/ScreenLayout';
import Header from '../../../components/common/Header';
import MoreGrid from '../../../components/mobile/MoreGrid';
import { SCHOOL_ADMIN_MORE_SECTIONS } from './schoolAdminMoreSections';

/** School Administrator More (mobile): eight cards; two columns on phones, up to four on tablets. */
export default function SchoolAdminMoreScreen() {
  return (
    <ScreenLayout>
      <Header title="More" />
      <MoreGrid testID="school-admin-more" sections={SCHOOL_ADMIN_MORE_SECTIONS} phoneCols={2} maxCols={4} />
    </ScreenLayout>
  );
}
