import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { Phase1ThemeProvider } from '../../../context/ThemeContext';
import { IS_NATIVE, P1 } from './tokens';

/**
 * Wraps a Phase 1 screen (launch, signed-out pages, verification, password
 * setup, onboarding) on Android / iOS: Light palette whatever the device or
 * saved theme, dark status-bar content on the paper canvas, and the
 * notebook-rule loader for any loader inside. The saved theme is not changed,
 * so it applies again once the user reaches their signed-in portal.
 * Web renders children unchanged.
 */
export default function Phase1Surface({ children }: { children: React.ReactNode }) {
  if (!IS_NATIVE) return <>{children}</>;
  return (
    <Phase1ThemeProvider>
      <StatusBar style="dark" backgroundColor={P1.canvas} />
      {children}
    </Phase1ThemeProvider>
  );
}
