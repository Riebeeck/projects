import { useCallback, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { api, formatCents } from '../../lib/api';
import type { Job } from '../../lib/api';

const STATUS_COLORS: Record<string, string> = {
  draft: '#6b7280',
  priced: '#2563eb',
  booked: '#16a34a',
  completed: '#9333ea',
  confirmed: '#059669',
  cancelled: '#dc2626',
};

export default function JobsScreen() {
  const router = useRouter();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      api.listJobs()
        .then(setJobs)
        .finally(() => setLoading(false));
    }, [])
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  if (jobs.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyTitle}>No jobs yet</Text>
        <Text style={styles.emptySubtitle}>Get started by requesting a quote</Text>
        <Pressable
          style={styles.ctaButton}
          onPress={() => router.push('/job/new')}
        >
          <Text style={styles.ctaText}>Get a Quote</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <FlatList
      data={jobs}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => (
        <Pressable
          style={styles.card}
          onPress={() => router.push(`/job/${item.id}/status`)}
        >
          <View style={styles.cardRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.address} numberOfLines={1}>
                {item.pickup_address}
              </Text>
              <Text style={styles.categories}>
                {item.item_categories.slice(0, 3).join(', ').replace(/_/g, ' ')}
              </Text>
              <Text style={styles.date}>
                {new Date(item.created_at).toLocaleDateString()}
              </Text>
            </View>
            <View style={styles.cardRight}>
              <Text
                style={[
                  styles.statusBadge,
                  { backgroundColor: (STATUS_COLORS[item.status] || '#6b7280') + '20', color: STATUS_COLORS[item.status] || '#6b7280' },
                ]}
              >
                {item.status}
              </Text>
              {item.customer_price && (
                <Text style={styles.price}>{formatCents(item.customer_price)}</Text>
              )}
            </View>
          </View>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f9fafb', padding: 24 },
  emptyTitle: { fontSize: 20, fontWeight: '600', color: '#111827', marginBottom: 8 },
  emptySubtitle: { fontSize: 14, color: '#6b7280', marginBottom: 24 },
  ctaButton: { backgroundColor: '#2563eb', paddingVertical: 12, paddingHorizontal: 24, borderRadius: 10 },
  ctaText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  list: { padding: 16, gap: 12 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between' },
  address: { fontSize: 16, fontWeight: '500', color: '#111827', marginBottom: 4 },
  categories: { fontSize: 13, color: '#6b7280', marginBottom: 2 },
  date: { fontSize: 12, color: '#9ca3af' },
  cardRight: { alignItems: 'flex-end', marginLeft: 12 },
  statusBadge: { fontSize: 12, fontWeight: '600', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10, overflow: 'hidden' },
  price: { fontSize: 15, fontWeight: '700', color: '#111827', marginTop: 4 },
});
