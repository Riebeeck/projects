import { useEffect, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { api, formatCents } from '../../../lib/api';
import type { Job } from '../../../lib/api';

const PRICE_LABELS: Record<string, string> = {
  base_labor_charge: 'Labor',
  volume_charge: 'Volume',
  weight_charge: 'Weight',
  distance_charge: 'Distance',
  access_surcharge: 'Access Surcharge',
  platform_fee: 'Service Fee',
  disposal_cost: 'Disposal',
};

const PRICE_FIELDS = [
  'base_labor_charge',
  'volume_charge',
  'weight_charge',
  'distance_charge',
  'access_surcharge',
  'platform_fee',
  'disposal_cost',
] as const;

export default function PriceScreen() {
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

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.address}>{job.pickup_address}</Text>

      <View style={styles.card}>
        {PRICE_FIELDS.map((field) => {
          const value = job[field];
          if (!value) return null;
          return (
            <View key={field} style={styles.priceRow}>
              <Text style={styles.priceLabel}>{PRICE_LABELS[field]}</Text>
              <Text style={styles.priceValue}>{formatCents(value)}</Text>
            </View>
          );
        })}

        <View style={styles.divider} />

        <View style={styles.priceRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>
            {job.customer_price ? formatCents(job.customer_price) : '--'}
          </Text>
        </View>
      </View>

      <Pressable
        style={styles.bookBtn}
        onPress={() => router.push(`/job/${job.id}/book`)}
      >
        <Text style={styles.bookBtnText}>Book Now</Text>
      </Pressable>

      <Pressable style={styles.cancelBtn} onPress={() => router.back()}>
        <Text style={styles.cancelBtnText}>Cancel</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  content: { padding: 24 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  address: { fontSize: 14, color: '#6b7280', marginBottom: 16 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 20, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, elevation: 1, marginBottom: 24 },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
  priceLabel: { fontSize: 15, color: '#6b7280' },
  priceValue: { fontSize: 15, fontWeight: '500', color: '#111827' },
  divider: { height: 1, backgroundColor: '#e5e7eb', marginVertical: 8 },
  totalLabel: { fontSize: 18, fontWeight: '700', color: '#111827' },
  totalValue: { fontSize: 18, fontWeight: '700', color: '#2563eb' },
  bookBtn: { backgroundColor: '#2563eb', paddingVertical: 16, borderRadius: 12, alignItems: 'center', marginBottom: 12 },
  bookBtnText: { color: '#fff', fontSize: 17, fontWeight: '600' },
  cancelBtn: { alignItems: 'center', paddingVertical: 12 },
  cancelBtnText: { color: '#6b7280', fontSize: 15 },
});
