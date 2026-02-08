import { useEffect, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { api, formatCents } from '../../../lib/api';
import type { Job } from '../../../lib/api';

const TIME_WINDOWS = [
  { value: 'morning', label: 'Morning (8am-12pm)' },
  { value: 'afternoon', label: 'Afternoon (12pm-4pm)' },
  { value: 'evening', label: 'Evening (4pm-7pm)' },
];

export default function BookScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [selectedWindow, setSelectedWindow] = useState('morning');
  const [selectedDate, setSelectedDate] = useState('');

  useEffect(() => {
    if (id) {
      api.getJob(id).then(setJob).finally(() => setLoading(false));
    }
    // Default to tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setSelectedDate(tomorrow.toISOString().split('T')[0]);
  }, [id]);

  const handleBook = async () => {
    if (!id || !selectedDate) return;
    setBooking(true);
    try {
      await api.bookJob(id, {
        requested_date: selectedDate,
        requested_window: selectedWindow,
        payment_method_id: 'pm_test_placeholder',
      });
      router.replace(`/job/${id}/status`);
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Booking failed');
    } finally {
      setBooking(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  if (!job) return null;

  // Generate next 7 days as date options
  const dateOptions: { value: string; label: string }[] = [];
  for (let i = 1; i <= 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    dateOptions.push({
      value: d.toISOString().split('T')[0],
      label: d.toLocaleDateString(Platform.OS === 'ios' ? 'en-US' : undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      }),
    });
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.subtitle}>
        {job.pickup_address} · {job.customer_price ? formatCents(job.customer_price) : ''}
      </Text>

      <Text style={styles.sectionTitle}>Select Date</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dateScroll}>
        {dateOptions.map((d) => (
          <Pressable
            key={d.value}
            style={[
              styles.dateChip,
              selectedDate === d.value && styles.dateChipActive,
            ]}
            onPress={() => setSelectedDate(d.value)}
          >
            <Text
              style={[
                styles.dateChipText,
                selectedDate === d.value && styles.dateChipTextActive,
              ]}
            >
              {d.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <Text style={styles.sectionTitle}>Time Window</Text>
      {TIME_WINDOWS.map((tw) => (
        <Pressable
          key={tw.value}
          style={[
            styles.windowOption,
            selectedWindow === tw.value && styles.windowOptionActive,
          ]}
          onPress={() => setSelectedWindow(tw.value)}
        >
          <View
            style={[
              styles.radio,
              selectedWindow === tw.value && styles.radioActive,
            ]}
          />
          <Text style={styles.windowLabel}>{tw.label}</Text>
        </Pressable>
      ))}

      <View style={styles.paymentPlaceholder}>
        <Text style={styles.placeholderText}>
          Payment (Stripe) — coming soon{'\n'}Booking proceeds without payment in test mode.
        </Text>
      </View>

      <Pressable
        style={[styles.bookBtn, (booking || !selectedDate) && styles.disabled]}
        onPress={handleBook}
      >
        {booking ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.bookBtnText}>
            Confirm Booking{job.customer_price ? ` — ${formatCents(job.customer_price)}` : ''}
          </Text>
        )}
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  content: { padding: 24 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  subtitle: { fontSize: 14, color: '#6b7280', marginBottom: 24 },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: '#111827', marginBottom: 12 },
  dateScroll: { marginBottom: 24 },
  dateChip: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10, borderWidth: 1, borderColor: '#d1d5db', backgroundColor: '#fff', marginRight: 8 },
  dateChipActive: { backgroundColor: '#2563eb', borderColor: '#2563eb' },
  dateChipText: { fontSize: 14, color: '#374151' },
  dateChipTextActive: { color: '#fff' },
  windowOption: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 10, borderWidth: 1, borderColor: '#e5e7eb', backgroundColor: '#fff', marginBottom: 8 },
  windowOptionActive: { borderColor: '#2563eb', backgroundColor: '#eff6ff' },
  radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: '#d1d5db' },
  radioActive: { borderColor: '#2563eb', backgroundColor: '#2563eb' },
  windowLabel: { fontSize: 15, color: '#374151' },
  paymentPlaceholder: { borderWidth: 1, borderStyle: 'dashed', borderColor: '#d1d5db', borderRadius: 10, padding: 16, marginVertical: 20, alignItems: 'center' },
  placeholderText: { color: '#9ca3af', fontSize: 13, textAlign: 'center' },
  bookBtn: { backgroundColor: '#2563eb', paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
  bookBtnText: { color: '#fff', fontSize: 17, fontWeight: '600' },
  disabled: { opacity: 0.5 },
});
