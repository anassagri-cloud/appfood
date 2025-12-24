import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function AdminTabLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="notification-templates" />
        <Stack.Screen name="notification-settings" />
        <Stack.Screen name="send-notifications" />
        <Stack.Screen name="notification-analytics" />
      </Stack>
    </>
  );
}
