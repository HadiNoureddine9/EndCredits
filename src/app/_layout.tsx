import { useFonts } from 'expo-font';
import { DarkTheme, ThemeProvider } from 'expo-router';
import { Stack } from 'expo-router/js-stack';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { Stage } from '@/components/stage';
import { FONT_FAMILIES } from '@/constants/fonts';
import { useTheme } from '@/hooks/use-theme';
import { useStore } from '@/store/use-store';

SplashScreen.preventAutoHideAsync();

/** One dark theme, one stack: Home (the Live Month) on the bottom, a finished Month, Analytics or Settings pushed from the right. */
export default function RootLayout() {
  const theme = useTheme();
  const hydrated = useStore((s) => s.hydrated);
  const [fontsLoaded, fontError] = useFonts(FONT_FAMILIES);
  const ready = hydrated && (fontsLoaded || fontError !== null);

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  const navTheme = {
    ...DarkTheme,
    colors: { ...DarkTheme.colors, background: theme.bg, card: theme.bg, text: theme.fg, border: theme.line, primary: theme.lamp, notification: theme.over },
  };

  // `cardStyle` is the JS stack's content style. `flex: 1` is load-bearing on web: when the stack fills the window the card
  // otherwise gets `minHeight: 100%` and no flex, grows to its content, and the screen's ScrollView never scrolls.
  return (
    <ThemeProvider value={navTheme}>
      <StatusBar style="light" />
      <Stage rail={ready}>
        {ready ? (
          <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right', cardStyle: [styles.card, { backgroundColor: theme.bg }] }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="month" />
            <Stack.Screen name="analytics" />
            <Stack.Screen name="settings" />
          </Stack>
        ) : (
          <View style={[styles.blank, { backgroundColor: theme.bg }]} />
        )}
      </Stage>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({ blank: { flex: 1 }, card: { flex: 1, minHeight: 0 } });
