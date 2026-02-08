import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  Image,
  StyleSheet,
  Alert,
  Switch,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { api } from '../../lib/api';

const CATEGORIES = [
  { value: 'furniture', label: 'Furniture' },
  { value: 'appliances', label: 'Appliances' },
  { value: 'electronics', label: 'Electronics' },
  { value: 'yard_waste', label: 'Yard Waste' },
  { value: 'construction_debris', label: 'Construction' },
  { value: 'mattress', label: 'Mattress' },
  { value: 'general_junk', label: 'General Junk' },
  { value: 'tires', label: 'Tires' },
  { value: 'other', label: 'Other' },
];

export default function NewJobScreen() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [photos, setPhotos] = useState<string[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [description, setDescription] = useState('');
  const [volume, setVolume] = useState('');
  const [weight, setWeight] = useState('');
  const [address, setAddress] = useState('');
  const [unit, setUnit] = useState('');
  const [hasStairs, setHasStairs] = useState(false);
  const [floor, setFloor] = useState('1');
  const [carryDistance, setCarryDistance] = useState('0');
  const [needsDisassembly, setNeedsDisassembly] = useState(false);
  const [loading, setLoading] = useState(false);

  const pickPhotos = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      quality: 0.8,
    });
    if (!result.canceled) {
      setPhotos((prev) => [...prev, ...result.assets.map((a) => a.uri)]);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Camera access is required to take photos.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.8 });
    if (!result.canceled) {
      setPhotos((prev) => [...prev, result.assets[0].uri]);
    }
  };

  const toggleCategory = (cat: string) => {
    setCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const job = await api.createJob({
        pickup_address: address,
        pickup_unit: unit || undefined,
        item_categories: categories,
        item_description: description || undefined,
        estimated_volume_cuyd: volume ? parseFloat(volume) : undefined,
        estimated_weight_lbs: weight ? parseFloat(weight) : undefined,
        has_stairs: hasStairs,
        floor_number: parseInt(floor) || 1,
        carry_distance_ft: parseInt(carryDistance) || 0,
        needs_disassembly: needsDisassembly,
      });

      // Upload photos
      for (const uri of photos) {
        await api.uploadPhoto(job.id, uri);
      }

      // Price the job
      await api.priceJob(job.id);

      router.replace(`/job/${job.id}/price`);
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const progress = [1, 2, 3, 4];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Progress bar */}
      <View style={styles.progressRow}>
        {progress.map((s) => (
          <View
            key={s}
            style={[styles.progressDot, s <= step && styles.progressActive]}
          />
        ))}
      </View>

      {/* Step 1: Photos */}
      {step === 1 && (
        <View>
          <Text style={styles.stepTitle}>Upload Photos</Text>
          <Text style={styles.stepSubtitle}>
            Take photos of the items you want removed
          </Text>

          <View style={styles.photoButtons}>
            <Pressable style={styles.photoBtn} onPress={takePhoto}>
              <Text style={styles.photoBtnText}>Take Photo</Text>
            </Pressable>
            <Pressable style={styles.photoBtn} onPress={pickPhotos}>
              <Text style={styles.photoBtnText}>Choose from Library</Text>
            </Pressable>
          </View>

          {photos.length > 0 && (
            <View style={styles.photoGrid}>
              {photos.map((uri, i) => (
                <View key={i} style={styles.photoWrap}>
                  <Image source={{ uri }} style={styles.photoThumb} />
                  <Pressable
                    style={styles.photoRemove}
                    onPress={() => setPhotos((prev) => prev.filter((_, j) => j !== i))}
                  >
                    <Text style={styles.photoRemoveText}>x</Text>
                  </Pressable>
                </View>
              ))}
            </View>
          )}

          <Pressable style={styles.nextBtn} onPress={() => setStep(2)}>
            <Text style={styles.nextBtnText}>Next</Text>
          </Pressable>
        </View>
      )}

      {/* Step 2: Items */}
      {step === 2 && (
        <View>
          <Text style={styles.stepTitle}>What are you removing?</Text>

          <View style={styles.chipGrid}>
            {CATEGORIES.map((cat) => (
              <Pressable
                key={cat.value}
                style={[
                  styles.chip,
                  categories.includes(cat.value) && styles.chipActive,
                ]}
                onPress={() => toggleCategory(cat.value)}
              >
                <Text
                  style={[
                    styles.chipText,
                    categories.includes(cat.value) && styles.chipTextActive,
                  ]}
                >
                  {cat.label}
                </Text>
              </Pressable>
            ))}
          </View>

          <TextInput
            style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
            placeholder="Describe items (optional)"
            value={description}
            onChangeText={setDescription}
            multiline
          />

          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Volume (cu yd)</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. 2.0"
                value={volume}
                onChangeText={setVolume}
                keyboardType="decimal-pad"
              />
            </View>
            <View style={{ width: 12 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Weight (lbs)</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. 200"
                value={weight}
                onChangeText={setWeight}
                keyboardType="decimal-pad"
              />
            </View>
          </View>

          <View style={styles.buttonRow}>
            <Pressable style={styles.backBtn} onPress={() => setStep(1)}>
              <Text style={styles.backBtnText}>Back</Text>
            </Pressable>
            <Pressable
              style={[styles.nextBtn, { flex: 1 }, categories.length === 0 && styles.disabled]}
              onPress={() => categories.length > 0 && setStep(3)}
            >
              <Text style={styles.nextBtnText}>Next</Text>
            </Pressable>
          </View>
        </View>
      )}

      {/* Step 3: Address */}
      {step === 3 && (
        <View>
          <Text style={styles.stepTitle}>Pickup Address</Text>

          <TextInput
            style={styles.input}
            placeholder="Street address"
            value={address}
            onChangeText={setAddress}
          />
          <TextInput
            style={styles.input}
            placeholder="Apt / Unit (optional)"
            value={unit}
            onChangeText={setUnit}
          />

          <View style={styles.buttonRow}>
            <Pressable style={styles.backBtn} onPress={() => setStep(2)}>
              <Text style={styles.backBtnText}>Back</Text>
            </Pressable>
            <Pressable
              style={[styles.nextBtn, { flex: 1 }, !address && styles.disabled]}
              onPress={() => address && setStep(4)}
            >
              <Text style={styles.nextBtnText}>Next</Text>
            </Pressable>
          </View>
        </View>
      )}

      {/* Step 4: Access */}
      {step === 4 && (
        <View>
          <Text style={styles.stepTitle}>Access Details</Text>

          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Items require stairs</Text>
            <Switch value={hasStairs} onValueChange={setHasStairs} />
          </View>

          {hasStairs && (
            <View style={{ marginBottom: 12 }}>
              <Text style={styles.label}>What floor?</Text>
              <TextInput
                style={[styles.input, { width: 100 }]}
                value={floor}
                onChangeText={setFloor}
                keyboardType="number-pad"
              />
            </View>
          )}

          <View style={{ marginBottom: 12 }}>
            <Text style={styles.label}>Distance to truck (ft)</Text>
            <TextInput
              style={[styles.input, { width: 100 }]}
              value={carryDistance}
              onChangeText={setCarryDistance}
              keyboardType="number-pad"
            />
          </View>

          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Items need disassembly</Text>
            <Switch value={needsDisassembly} onValueChange={setNeedsDisassembly} />
          </View>

          <View style={styles.buttonRow}>
            <Pressable style={styles.backBtn} onPress={() => setStep(3)}>
              <Text style={styles.backBtnText}>Back</Text>
            </Pressable>
            <Pressable
              style={[styles.nextBtn, { flex: 1 }, loading && styles.disabled]}
              onPress={handleSubmit}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.nextBtnText}>Get Price</Text>
              )}
            </Pressable>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  content: { padding: 24 },
  progressRow: { flexDirection: 'row', gap: 6, marginBottom: 24 },
  progressDot: { flex: 1, height: 4, borderRadius: 2, backgroundColor: '#e5e7eb' },
  progressActive: { backgroundColor: '#2563eb' },
  stepTitle: { fontSize: 20, fontWeight: '700', color: '#111827', marginBottom: 4 },
  stepSubtitle: { fontSize: 14, color: '#6b7280', marginBottom: 16 },
  photoButtons: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  photoBtn: { flex: 1, backgroundColor: '#2563eb', paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
  photoBtnText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  photoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  photoWrap: { position: 'relative' },
  photoThumb: { width: 80, height: 80, borderRadius: 8 },
  photoRemove: { position: 'absolute', top: -4, right: -4, backgroundColor: '#dc2626', width: 20, height: 20, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  photoRemoveText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: '#d1d5db', backgroundColor: '#fff' },
  chipActive: { backgroundColor: '#2563eb', borderColor: '#2563eb' },
  chipText: { fontSize: 14, color: '#374151' },
  chipTextActive: { color: '#fff' },
  input: { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, fontSize: 15, backgroundColor: '#fff', marginBottom: 12 },
  label: { fontSize: 14, fontWeight: '500', color: '#374151', marginBottom: 4 },
  row: { flexDirection: 'row', marginBottom: 4 },
  buttonRow: { flexDirection: 'row', gap: 12, marginTop: 16 },
  nextBtn: { backgroundColor: '#2563eb', paddingVertical: 14, borderRadius: 10, alignItems: 'center' },
  nextBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  backBtn: { paddingVertical: 14, paddingHorizontal: 20, borderRadius: 10, borderWidth: 1, borderColor: '#d1d5db' },
  backBtnText: { color: '#374151', fontSize: 16, fontWeight: '500' },
  disabled: { opacity: 0.5 },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  switchLabel: { fontSize: 15, color: '#374151' },
});
