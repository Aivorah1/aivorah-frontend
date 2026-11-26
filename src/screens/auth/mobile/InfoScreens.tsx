import React, { useState } from 'react';
import { Linking, Pressable, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { FAQS as STUDENT_FAQS } from '../../student/helpCenter/constants';
import { FAQS as PARENT_FAQS } from '../../parent/help-center/constants';
import { TEACHER_FAQS } from '../../shared/help-support/constants';
import { SUPPORT_EMAIL } from '../../../constants/supportContact';
import MobileAuthLayout from './MobileAuthLayout';
import { HandbookArt, IndexCardsArt } from './art';
import { P1, sans, serif } from './tokens';

type Faq = { q: string; a: string };
/** Pre-login FAQs reuse the existing approved Help Center FAQ content per role. */
const FAQ_SETS: { key: string; label: string; faqs: Faq[] }[] = [
  { key: 'student', label: 'Student', faqs: STUDENT_FAQS },
  { key: 'teacher', label: 'Teacher', faqs: TEACHER_FAQS },
  { key: 'parent', label: 'Parent', faqs: PARENT_FAQS },
];

function FaqRow({ faq }: { faq: Faq }) {
  const [open, setOpen] = useState(false);
  return (
    <View style={{ borderWidth: 1, borderColor: P1.sand, borderRadius: 12, backgroundColor: P1.surface, marginBottom: 10 }}>
      <Pressable onPress={() => setOpen((o) => !o)} accessibilityRole="button" accessibilityState={{ expanded: open }}
        style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 10 }}>
        <Text style={{ ...sans('600'), flex: 1, fontSize: 15, lineHeight: 21, color: P1.ink }}>{faq.q}</Text>
        <Feather name={open ? 'chevron-up' : 'chevron-down'} size={18} color={P1.slate} />
      </Pressable>
      {open && <Text style={{ ...sans('400'), fontSize: 15, lineHeight: 22, color: P1.slate, paddingHorizontal: 14, paddingBottom: 14 }}>{faq.a}</Text>}
    </View>
  );
}

export function FaqsScreen({ onBack }: { onBack: () => void }) {
  const [setKey, setSetKey] = useState('student');
  const current = FAQ_SETS.find((s) => s.key === setKey)!;
  return (
    <MobileAuthLayout testID="faqs-screen" onBack={onBack} art={<IndexCardsArt width={130} />} wideArt={<IndexCardsArt width={300} />}>
      <Text accessibilityRole="header" style={{ ...serif('600'), fontSize: 30, lineHeight: 36, color: P1.ink, marginBottom: 14 }}>FAQs</Text>
      <View accessibilityRole="tablist" style={{ flexDirection: 'row', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        {FAQ_SETS.map((s) => {
          const sel = s.key === setKey;
          return (
            <Pressable key={s.key} onPress={() => setSetKey(s.key)} accessibilityRole="tab" accessibilityState={{ selected: sel }}
              style={{ minHeight: 44, paddingHorizontal: 16, borderRadius: 999, justifyContent: 'center', borderWidth: 1.2,
                borderColor: sel ? P1.navy : P1.sand, backgroundColor: sel ? P1.navy : P1.surface, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              {sel && <Feather name="check" size={14} color={P1.white} />}
              <Text style={{ ...sans('600'), fontSize: 15, color: sel ? P1.white : P1.ink }}>{s.label}</Text>
            </Pressable>
          );
        })}
      </View>
      {current.faqs.map((f) => <FaqRow key={f.q} faq={f} />)}
    </MobileAuthLayout>
  );
}

/** Pre-login Help: the existing Aivorah support contact (ticket / chat need a signed-in account). */
export function HelpScreen({ onBack }: { onBack: () => void }) {
  return (
    <MobileAuthLayout testID="help-screen" onBack={onBack} art={<HandbookArt width={170} />} wideArt={<HandbookArt width={340} />}>
      <Text accessibilityRole="header" style={{ ...serif('600'), fontSize: 30, lineHeight: 36, color: P1.ink, marginBottom: 16 }}>Help</Text>
      <Pressable
        onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}`).catch(() => {})}
        accessibilityRole="link"
        accessibilityHint="Opens your email app"
        style={({ pressed }) => ({
          minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, borderRadius: 12,
          borderWidth: 1, borderColor: P1.sand, backgroundColor: pressed ? '#F1E8D8' : P1.surface,
        })}
      >
        <Feather name="headphones" size={20} color={P1.ink} />
        <Text style={{ ...sans('600'), flex: 1, fontSize: 16, color: P1.ink }}>{SUPPORT_EMAIL}</Text>
        <Feather name="chevron-right" size={18} color={P1.slate} />
      </Pressable>
    </MobileAuthLayout>
  );
}
