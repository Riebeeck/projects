import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';

export default function HomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Junk removal, simplified</Text>
      <Text style={styles.subtitle}>
        Upload photos of your items, get an instant price, and book a pickup.
      </Text>

      <Pressable
        style={styles.ctaButton}
        onPress={() => router.push('/job/new')}
      >
        <Text style={styles.ctaText}>Get a Quote</Text>
      </Pressable>

      <View style={styles.steps}>
        {[
          { num: '1', title: 'Upload Photos', desc: 'Snap photos of items to remove' },
          { num: '2', title: 'Get Your Price', desc: 'Transparent breakdown — no surprises' },
          { num: '3', title: 'Book & Relax', desc: 'Pick a time and we handle the rest' },
        ].map((step) => (
          <View key={step.num} style={styles.stepCard}>
            <Text style={styles.stepNum}>{step.num}</Text>
            <Text style={styles.stepTitle}>{step.title}</Text>
            <Text style={styles.stepDesc}>{step.desc}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb', padding: 24, justifyContent: 'center' },
  title: { fontSize: 28, fontWeight: 'bold', color: '#111827', textAlign: 'center', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#6b7280', textAlign: 'center', marginBottom: 32, paddingHorizontal: 20 },
  ctaButton: {
    backgroundColor: '#2563eb',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    alignSelf: 'center',
    marginBottom: 40,
  },
  ctaText: { color: '#fff', fontSize: 18, fontWeight: '600' },
  steps: { gap: 12 },
  stepCard: { backgroundColor: '#fff', borderRadius: 12, padding: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 },
  stepNum: { fontSize: 20, fontWeight: 'bold', color: '#2563eb', marginBottom: 4 },
  stepTitle: { fontSize: 16, fontWeight: '600', color: '#111827', marginBottom: 2 },
  stepDesc: { fontSize: 14, color: '#6b7280' },
});
