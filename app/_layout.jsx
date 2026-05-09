import { Stack } from 'expo-router';
import { AppSettingsProvider } from '../context/AppSettingsContext';

export default function RootLayout() {
  return (
    <AppSettingsProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="register" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(worker-tabs)" />
        <Stack.Screen name="request-new" />
        <Stack.Screen name="profile-edit" />
        <Stack.Screen name="faq-chatbot" />
      </Stack>
    </AppSettingsProvider>
  );
}
