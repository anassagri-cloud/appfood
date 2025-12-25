import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { UISettingsProvider } from '../contexts/UISettingsContext';
import { CategoriesProvider } from '../contexts/CategoriesContext';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      gcTime: 1000 * 60 * 30, // 30 minutes (renamed from cacheTime in React Query v5)
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <UISettingsProvider>
        <CategoriesProvider>
          <SafeAreaProvider>
            <StatusBar style="dark" />
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="admin" />
              <Stack.Screen name="subscriptions" />
              <Stack.Screen name="meal-details/[id]" />
              <Stack.Screen name="checkout" />
              <Stack.Screen name="orders" />
              <Stack.Screen name="favorites" />
              <Stack.Screen name="notifications" />
              <Stack.Screen name="language" />
              <Stack.Screen name="help" />
              <Stack.Screen name="about" />
            </Stack>
          </SafeAreaProvider>
        </CategoriesProvider>
      </UISettingsProvider>
    </QueryClientProvider>
  );
}
