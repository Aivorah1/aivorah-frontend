/**
 * KeyboardAvoidingView behaviour for Android AND iOS.
 *
 * Expo SDK 55 / React Native draws Android apps edge-to-edge, so Android no
 * longer shrinks the window when the keyboard opens (adjustResize has no
 * effect). The old `Platform.OS === 'ios' ? 'padding' : undefined` therefore
 * left the keyboard covering fields on Android (e.g. the sign-in password).
 * 'padding' works on both platforms; nested avoiding views re-measure their
 * own frame, so an inner one only adds what is still covered.
 */
export const KEYBOARD_BEHAVIOR = 'padding' as const;
