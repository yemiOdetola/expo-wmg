import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Image,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Colors } from '../../../constants/colors';
import { CATEGORIES, CATEGORY_LIST } from '../../../constants/categories';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';
import { listingService } from '../../../services/listing.service';
import { useAuthStore } from '../../../store/auth';
import { WasteCategory } from '../../../types';

const DEMO_IMAGES: Record<string, string> = {
  paper: 'https://picsum.photos/seed/paper_new/600/400',
  plastic: 'https://picsum.photos/seed/plastic_new/600/400',
  glass: 'https://picsum.photos/seed/glass_new/600/400',
  textile: 'https://picsum.photos/seed/textile_new/600/400',
  furniture: 'https://picsum.photos/seed/furniture_new/600/400',
  'e-waste': 'https://picsum.photos/seed/ewaste_new/600/400',
  batteries: 'https://picsum.photos/seed/battery_new/600/400',
  metal: 'https://picsum.photos/seed/metal_new/600/400',
  generic: 'https://picsum.photos/seed/generic_new/600/400',
};

export default function NewListingScreen() {
  const { user } = useAuthStore();
  const qc = useQueryClient();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [instruction, setInstruction] = useState('');
  const [weight, setWeight] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState<WasteCategory>('generic');
  const [image, setImage] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const mutation = useMutation({
    mutationFn: () =>
      listingService.create({
        title: title.trim(),
        description: description.trim(),
        instruction: instruction.trim(),
        weight: Number(weight),
        price: Number(price),
        category,
        image: image || DEMO_IMAGES[category],
        location: user?.location || { lat: 6.5244, lng: 3.3792, address: 'Lagos, Nigeria' },
        userId: user!.id,
        userName: user!.name,
        userAvatar: user!.avatar,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['listings'] });
      Alert.alert('Success! 🎉', 'Your waste listing has been posted. Nearby recyclers will be notified.', [
        { text: 'View Listings', onPress: () => router.push('/(app)/listings') },
        { text: 'Go Home', onPress: () => router.replace('/(app)') },
      ]);
    },
    onError: (err: any) => Alert.alert('Error', err.message),
  });

  const validate = () => {
    const e: Record<string, string> = {};
    if (!title.trim()) e.title = 'Title is required';
    if (!description.trim()) e.description = 'Description is required';
    if (!weight || Number(weight) <= 0) e.weight = 'Enter a valid weight';
    if (!price || Number(price) <= 0) e.price = 'Enter a valid price';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });
    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const handleSubmit = () => {
    if (!validate()) return;
    mutation.mutate();
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color={Colors.text.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>New Listing</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Image Picker */}
          <TouchableOpacity style={styles.imagePicker} onPress={pickImage} activeOpacity={0.8}>
            {image ? (
              <Image source={{ uri: image }} style={styles.imagePreview} />
            ) : (
              <View style={styles.imagePlaceholder}>
                <Ionicons name="camera-outline" size={36} color={Colors.text.tertiary} />
                <Text style={styles.imagePlaceholderText}>Tap to add a photo</Text>
                <Text style={styles.imagePlaceholderHint}>16:9 ratio recommended</Text>
              </View>
            )}
            <View style={styles.imageOverlayBtn}>
              <Ionicons name="camera" size={16} color="#fff" />
            </View>
          </TouchableOpacity>

          {/* Category Selection */}
          <Text style={styles.label}>Waste Category <Text style={styles.required}>*</Text></Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.catScroll}
            contentContainerStyle={styles.catContent}
          >
            {CATEGORY_LIST.map((cat) => {
              const meta = CATEGORIES[cat];
              const active = category === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  style={[styles.catChip, active && { backgroundColor: meta.bg, borderColor: meta.color }]}
                  onPress={() => setCategory(cat)}
                >
                  <View style={[styles.catIcon, !active && { backgroundColor: Colors.borderLight }]}>
                    <Ionicons name={meta.icon as any} size={16} color={active ? meta.color : Colors.text.tertiary} />
                  </View>
                  <Text style={[styles.catLabel, active && { color: meta.color }]}>{meta.label}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <Input label="Title" placeholder="e.g. Old Newspaper Bundles" value={title}
            onChangeText={setTitle} leftIcon="create-outline" error={errors.title} required />

          <Input label="Description" placeholder="Describe the waste material, condition, and quantity..."
            value={description} onChangeText={setDescription}
            multiline numberOfLines={4} textAlignVertical="top"
            style={{ minHeight: 100, paddingTop: 12 }}
            leftIcon="document-text-outline" error={errors.description} required />

          <Input label="Pickup Instructions" placeholder="Special instructions for the recycler..."
            value={instruction} onChangeText={setInstruction}
            multiline numberOfLines={3} textAlignVertical="top"
            style={{ minHeight: 80, paddingTop: 12 }}
            leftIcon="information-circle-outline" />

          <View style={styles.row}>
            <Input label="Weight (kg)" placeholder="0.0" value={weight}
              onChangeText={setWeight} keyboardType="decimal-pad"
              leftIcon="scale-outline" error={errors.weight} required
              containerStyle={{ flex: 1 }} />
            <View style={styles.rowSpacer} />
            <Input label="Price (₦)" placeholder="0" value={price}
              onChangeText={setPrice} keyboardType="numeric"
              leftIcon="cash-outline" error={errors.price} required
              containerStyle={{ flex: 1 }} />
          </View>

          {/* Preview */}
          {title && weight && price && (
            <View style={styles.preview}>
              <View style={styles.previewHeader}>
                <Ionicons name="eye-outline" size={14} color={Colors.primary} />
                <Text style={styles.previewLabel}>Preview</Text>
              </View>
              <Text style={styles.previewTitle}>{title}</Text>
              <View style={styles.previewMeta}>
                <Text style={styles.previewPrice}>₦{Number(price).toLocaleString()}</Text>
                <Text style={styles.previewWeight}>{weight} kg</Text>
              </View>
            </View>
          )}

          <Button
            title={mutation.isPending ? 'Posting...' : 'Post Listing'}
            onPress={handleSubmit}
            loading={mutation.isPending}
            variant="primary"
            size="lg"
            style={{ marginTop: 8 }}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingVertical: 12,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 12, backgroundColor: Colors.surface,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
  },
  headerTitle: { fontSize: 18, fontWeight: '700', color: Colors.text.primary },
  container: { padding: 20, paddingBottom: 40 },
  imagePicker: {
    height: 180, borderRadius: 16, overflow: 'hidden',
    backgroundColor: Colors.borderLight, marginBottom: 20, position: 'relative',
    borderWidth: 2, borderColor: Colors.border, borderStyle: 'dashed',
  },
  imagePreview: { width: '100%', height: '100%' },
  imagePlaceholder: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4 },
  imagePlaceholderText: { fontSize: 14, color: Colors.text.secondary, fontWeight: '600' },
  imagePlaceholderHint: { fontSize: 12, color: Colors.text.tertiary },
  imageOverlayBtn: {
    position: 'absolute', bottom: 12, right: 12,
    width: 36, height: 36, borderRadius: 10, backgroundColor: Colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  label: { fontSize: 14, fontWeight: '500', color: Colors.text.primary, marginBottom: 8 },
  required: { color: Colors.error },
  catScroll: { marginBottom: 16 },
  catContent: { gap: 8, paddingVertical: 4 },
  catChip: {
    alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 8,
    borderRadius: 14, borderWidth: 1.5, borderColor: Colors.border, backgroundColor: Colors.surface,
  },
  catIcon: {
    width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center',
    backgroundColor: Colors.primarySurface,
  },
  catLabel: { fontSize: 11, color: Colors.text.secondary, fontWeight: '600' },
  row: { flexDirection: 'row' },
  rowSpacer: { width: 12 },
  preview: {
    backgroundColor: Colors.primarySurface, borderRadius: 14, padding: 14, marginBottom: 16,
    borderWidth: 1, borderColor: Colors.primary + '30',
  },
  previewHeader: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 6 },
  previewLabel: { fontSize: 11, color: Colors.primary, fontWeight: '700', textTransform: 'uppercase' },
  previewTitle: { fontSize: 15, fontWeight: '700', color: Colors.text.primary, marginBottom: 6 },
  previewMeta: { flexDirection: 'row', gap: 12 },
  previewPrice: { fontSize: 16, fontWeight: '800', color: Colors.primary },
  previewWeight: { fontSize: 13, color: Colors.text.secondary, fontWeight: '500' },
});
