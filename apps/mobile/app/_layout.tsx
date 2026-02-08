import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: '#2563eb' },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: 'bold' },
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="job/new" options={{ title: 'Get a Quote' }} />
      <Stack.Screen name="job/[id]/price" options={{ title: 'Your Price' }} />
      <Stack.Screen name="job/[id]/book" options={{ title: 'Book Pickup' }} />
      <Stack.Screen name="job/[id]/status" options={{ title: 'Job Details' }} />
    </Stack>
  );
}
