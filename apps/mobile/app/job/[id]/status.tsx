import { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Pressable,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { api, formatCents } from '../../../lib/api';
import type { Job } from '../../../lib/api';

const STATUS_CONFIG: Record<string, { label: string; bg: string; fg: string }> = {
  draft: { label: 'Draft', bg: '#f3f4f6', fg: '#374151' },
  priced: { label: 'Priced', bg: '#dbeafe', fg: '#1d4ed8' },
  booked: { label: 'Booked', bg: '#dcfce7', fg: '#16a34a' },
  completed: { label: 'Completed', bg: '#f3e8ff', fg: '#9333ea' },
  confirmed: { label: 'Confirmed', bg: '#d1fae5', fg: '#059669' },
  cancelled: { label: 'Cancelled', bg: '#fee2e2', fg: '#dc2626' },
};

export default function StatusScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      api.getJob(id).then(setJob).finally(() => setLoading(false));
    }
  }, [id]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  if (!job) return null;

  const statusInfo = STATUS_CONFIG[job.status] || STATUS_CONFIG.draft;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={[styles.badge, { backgroundColor: statusInfo.bg, color: statusInfo.fg }]}>
          {statusInfo.label}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionLabel}>Pickup Address</Text>
        <Text style={styles.sectionValue}>{job.pickup_address}</Text>
        {job.pickup_unit && (
          <Text style={styles.sectionSub}>Unit {job.pickup_unit}</Text>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionLabel}>Items</Text>
        <View style={styles.chipRow}>
          {job.item_categories.map((cat) => (
            <Text key={cat} style={styles.itemChip}>
              {cat.replace(/_/g, ' ')}
            </Text>
          ))}
        </View>
        {job.item_description && (
          <Text style={styles.sectionSub}>{job.item_description}</Text>
        )}
      </View>

      {job.requested_date && (
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Scheduled</Text>
          <Text style={styles.sectionValue}>
            {new Date(job.requested_date + 'T00:00:00').toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}
            {job.requested_window
              ? ` · ${job.requested_window.charAt(0).toUpperCase() + job.requested_window.slice(1)}`
              : ''}
          </Text>
        </View>
      )}

      {job.customer_price && (
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Total Price</Text>
          <Text style={styles.priceValue}>{formatCents(job.customer_price)}</Text>
        </View>
      )}

      <Pressable
        style={styles.backBtn}
        onPress={() => router.navigate('/(tabs)/jobs')}
      >
        <Text style={styles.backBtnText}>Back to My Jobs</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  content: { padding: 24 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { alignItems: 'flex-start', marginBottom: 16 },
  badge: { fontSize: 14, fontWeight: '600', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, overflow: 'hidden' },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 },
  sectionLabel: { fontSize: 13, fontWeight: '500', color: '#6b7280', marginBottom: 4 },
  sectionValue: { fontSize: 16, color: '#111827' },
  sectionSub: { fontSize: 14, color: '#6b7280', marginTop: 4 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  itemChip: { fontSize: 12, color: '#374151', backgroundColor: '#f3f4f6', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, overflow: 'hidden' },
  priceValue: { fontSize: 24, fontWeight: '700', color: '#2563eb' },
  backBtn: { marginTop: 12, borderWidth: 1, borderColor: '#d1d5db', borderRadius: 10, paddingVertical: 14, alignItems: 'center' },
  backBtnText: { color: '#374151', fontSize: 15, fontWeight: '500' },
});
