import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { UserProvider } from '@/contexts/UserContext';
import { BeliefsProvider } from '@/contexts/BeliefsContext';
import { ToastProvider } from '@/contexts/ToastContext';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <UserProvider>
          <BeliefsProvider>
            <ToastProvider>
              <Stack>
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
                <Stack.Screen
                  name="belief/[id]"
                  options={{
                    headerShown: true,
                    title: 'Belief Details',
                    headerBackTitle: 'Back',
                  }}
                />
                <Stack.Screen
                  name="belief/[id]/critiques"
                  options={{
                    headerShown: true,
                    title: 'Critiques',
                    headerBackTitle: 'Back',
                  }}
                />
                <Stack.Screen
                  name="belief/[id]/history"
                  options={{
                    headerShown: true,
                    title: 'Revision History',
                    headerBackTitle: 'Back',
                  }}
                />
                <Stack.Screen
                  name="belief/[id]/write-critique"
                  options={{
                    headerShown: true,
                    title: 'Write Critique',
                    headerBackTitle: 'Cancel',
                  }}
                />
                <Stack.Screen
                  name="settings"
                  options={{
                    headerShown: true,
                    title: 'Settings',
                    headerBackTitle: 'Back',
                  }}
                />
              </Stack>
              <StatusBar style="auto" />
            </ToastProvider>
          </BeliefsProvider>
        </UserProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
