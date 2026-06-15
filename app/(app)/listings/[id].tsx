import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Colors } from '../../../constants/colors';
import { CATEGORIES } from '../../../constants/categories';
import { listingService } from '../../../services/listing.service';
import { useAuthStore } from '../../../store/auth';
import { StatusBadge, CategoryBadge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

export default function ListingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuthStore();
  const qc = useQueryClient();
  const isRecycler = user?.role === 'recycler';

  const [offerModal, setOfferModal] = useState(false);
  const [offerAmount, setOfferAmount] = useState('');
  const [offerMessage, setOfferMessage] = useState('');

  const { data: listing, isLoading } = useQuery({
    queryKey: ['listing', id],
    queryFn: () => listingService.getById(id!),
    enabled: !!id,
  });

  const offerMutation = useMutation({
    mutationFn: () =>
      listingService.makeOffer(id!, Number(offerAmount), offerMessage, user!.id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['listing', id] });
      qc.invalidateQueries({ queryKey: ['listings'] });
      setOfferModal(false);
      setOfferAmount('');
      setOfferMessage('');
      Alert.alert('Offer Sent!', 'Your offer has been submitted. The seller will be notified.');
    },
    onError: (err: any) => Alert.alert('Error', err.message),
  });

  const acceptMutation = useMutation({
    mutationFn: () => listingService.acceptOffer(id!),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['listing', id] });
      qc.invalidateQueries({ queryKey: ['listings'] });
      Alert.alert('Accepted!', 'You have accepted the offer. The recycler will be in touch.');
    },
    onError: (err: any) => Alert.alert('Error', err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: () => listingService.delete(id!),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['listings'] });
      router.back();
    },
    onError: (err: any) => Alert.alert('Error', err.message),
  });

  if (isLoading || !listing) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  const meta = CATEGORIES[listing.category] || CATEGORIES.generic;
  const isOwner = user?.id === listing.userId;
  const hasPendingOffer = listing.status === 'counter' && isOwner;
  const canMakeOffer = isRecycler && listing.status === 'available';

  const formatNaira = (n: number) => `₦${n.toLocaleString()}`;

  return (
    <View style={styles.flex}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        {/* Hero */}
        <View style={styles.hero}>
          <Image source={{ uri: listing.image }} style={styles.heroImage} />
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.8)']}
            style={styles.heroGradient}
          />
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color="#fff" />
          </TouchableOpacity>
          {isOwner && (
            <TouchableOpacity
              style={styles.deleteBtn}
              onPress={() =>
                Alert.alert('Delete Listing', 'Are you sure?', [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Delete', style: 'destructive', onPress: () => deleteMutation.mutate() },
                ])
              }
            >
              <Ionicons name="trash-outline" size={20} color="#fff" />
            </TouchableOpacity>
          )}
          <View style={styles.heroInfo}>
            <CategoryBadge category={listing.category} />
            <Text style={styles.heroTitle}>{listing.title}</Text>
            <View style={styles.heroMeta}>
              <Text style={styles.heroPrice}>{formatNaira(listing.price)}</Text>
              <View style={styles.heroWeight}>
                <Ionicons name="scale-outline" size={14} color="rgba(255,255,255,0.8)" />
                <Text style={styles.heroWeightText}>{listing.weight} kg</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.body}>
          {/* Status */}
          <View style={styles.statusRow}>
            <StatusBadge status={listing.status} />
            <Text style={styles.date}>Posted {dayjs(listing.createdAt).fromNow()}</Text>
          </View>

          {/* Description */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Description</Text>
            <Text style={styles.bodyText}>{listing.description}</Text>
          </View>

          {/* Instructions */}
          {listing.instruction && (
            <View style={[styles.section, styles.instructionBox]}>
              <View style={styles.instructionHeader}>
                <Ionicons name="information-circle-outline" size={16} color={Colors.primary} />
                <Text style={styles.sectionLabel}>Pickup Instructions</Text>
              </View>
              <Text style={styles.bodyText}>{listing.instruction}</Text>
            </View>
          )}

          {/* Location */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Location</Text>
            <View style={styles.locationRow}>
              <View style={styles.locationIcon}>
                <Ionicons name="location-outline" size={18} color={Colors.primary} />
              </View>
              <Text style={styles.locationText}>{listing.location?.address || 'Lagos, Nigeria'}</Text>
            </View>
          </View>

          {/* Seller */}
          <View style={[styles.section, styles.sellerCard]}>
            <Text style={styles.sectionLabel}>Posted by</Text>
            <View style={styles.sellerRow}>
              <Image source={{ uri: listing.userAvatar }} style={styles.sellerAvatar} />
              <View style={styles.sellerInfo}>
                <Text style={styles.sellerName}>{listing.userName}</Text>
                <Text style={styles.sellerMeta}>Household Recycler</Text>
              </View>
              <View style={styles.sellerContact}>
                <Ionicons name="chatbubble-outline" size={20} color={Colors.primary} />
              </View>
            </View>
          </View>

          {/* Counter offer for owner */}
          {hasPendingOffer && (
            <View style={styles.offerAlert}>
              <View style={styles.offerAlertHeader}>
                <Ionicons name="pricetag-outline" size={18} color={Colors.warning} />
                <Text style={styles.offerAlertTitle}>Counter Offer Received</Text>
              </View>
              <Text style={styles.offerAlertAmount}>{formatNaira(listing.counterOffer ?? 0)}</Text>
              <Text style={styles.offerAlertText}>A recycler has made a counter offer on your listing.</Text>
              <View style={styles.offerAlertActions}>
                <Button
                  title="Accept Offer"
                  onPress={() => acceptMutation.mutate()}
                  loading={acceptMutation.isPending}
                  variant="secondary"
                  size="sm"
                  style={{ flex: 1 }}
                />
                <Button
                  title="Decline"
                  onPress={() => {}}
                  variant="outline"
                  size="sm"
                  style={{ flex: 1 }}
                />
              </View>
            </View>
          )}

          {/* Negotiation History */}
          {listing.negotiationHistory && listing.negotiationHistory.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Negotiation History</Text>
              {listing.negotiationHistory.map((entry, i) => (
                <View
                  key={entry.id}
                  style={[
                    styles.negotiationEntry,
                    entry.from === 'user' ? styles.entryUser : styles.entryRecycler,
                  ]}
                >
                  <View style={styles.entryTop}>
                    <Text style={styles.entryFrom}>
                      {entry.from === 'user' ? '👤 Seller' : '♻️ Recycler'}
                    </Text>
                    <Text style={styles.entryAmount}>{formatNaira(entry.offer)}</Text>
                  </View>
                  <Text style={styles.entryMessage}>{entry.message}</Text>
                  <Text style={styles.entryTime}>{dayjs(entry.timestamp).fromNow()}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Bottom Action */}
      {canMakeOffer && (
        <View style={styles.bottomAction}>
          <View style={styles.bottomPrice}>
            <Text style={styles.bottomPriceLabel}>Asking price</Text>
            <Text style={styles.bottomPriceValue}>{formatNaira(listing.price)}</Text>
          </View>
          <Button
            title="Make an Offer"
            onPress={() => setOfferModal(true)}
            variant="primary"
            size="md"
            style={styles.offerBtn}
            fullWidth={false}
          />
        </View>
      )}

      {/* Offer Modal */}
      <Modal visible={offerModal} transparent animationType="slide" onRequestClose={() => setOfferModal(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.modalOverlay}>
          <View style={styles.modal}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Make an Offer</Text>
            <Text style={styles.modalSubtitle}>
              Asking: {formatNaira(listing.price)} · {listing.weight} kg
            </Text>

            <Text style={styles.inputLabel}>Your Offer (₦)</Text>
            <View style={styles.offerInputWrap}>
              <Text style={styles.nairaSign}>₦</Text>
              <TextInput
                style={styles.offerInput}
                placeholder="Enter amount"
                placeholderTextColor={Colors.text.tertiary}
                value={offerAmount}
                onChangeText={setOfferAmount}
                keyboardType="numeric"
                autoFocus
              />
            </View>

            <Text style={styles.inputLabel}>Message (optional)</Text>
            <TextInput
              style={styles.messageInput}
              placeholder="Add a note to your offer..."
              placeholderTextColor={Colors.text.tertiary}
              value={offerMessage}
              onChangeText={setOfferMessage}
              multiline
              numberOfLines={3}
            />

            <View style={styles.modalActions}>
              <Button title="Cancel" onPress={() => setOfferModal(false)} variant="outline" size="md" style={{ flex: 1 }} />
              <Button
                title="Submit Offer"
                onPress={() => offerMutation.mutate()}
                loading={offerMutation.isPending}
                disabled={!offerAmount || Number(offerAmount) <= 0}
                variant="primary"
                size="md"
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  hero: { height: 300, position: 'relative' },
  heroImage: { width: '100%', height: '100%', backgroundColor: Colors.border },
  heroGradient: { ...StyleSheet.absoluteFillObject },
  backBtn: {
    position: 'absolute', top: 52, left: 20,
    width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center', justifyContent: 'center',
  },
  deleteBtn: {
    position: 'absolute', top: 52, right: 20,
    width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center', justifyContent: 'center',
  },
  heroInfo: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20 },
  heroTitle: { fontSize: 22, fontWeight: '800', color: '#fff', marginTop: 8, marginBottom: 8, lineHeight: 28 },
  heroMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  heroPrice: { fontSize: 24, fontWeight: '900', color: '#fff' },
  heroWeight: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  heroWeightText: { fontSize: 14, color: 'rgba(255,255,255,0.8)', fontWeight: '600' },
  body: { padding: 20 },
  statusRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  date: { fontSize: 12, color: Colors.text.tertiary },
  section: { marginBottom: 20 },
  sectionLabel: { fontSize: 13, fontWeight: '700', color: Colors.text.tertiary, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8 },
  bodyText: { fontSize: 14, color: Colors.text.primary, lineHeight: 22 },
  instructionBox: {
    backgroundColor: Colors.primarySurface, borderRadius: 12, padding: 14,
    borderWidth: 1, borderColor: Colors.primary + '20',
  },
  instructionHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  locationIcon: {
    width: 36, height: 36, borderRadius: 10, backgroundColor: Colors.primarySurface,
    alignItems: 'center', justifyContent: 'center',
  },
  locationText: { fontSize: 14, color: Colors.text.primary, fontWeight: '500', flex: 1 },
  sellerCard: {
    backgroundColor: Colors.surface, borderRadius: 16, padding: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  sellerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  sellerAvatar: { width: 48, height: 48, borderRadius: 14, backgroundColor: Colors.border },
  sellerInfo: { flex: 1 },
  sellerName: { fontSize: 15, fontWeight: '700', color: Colors.text.primary },
  sellerMeta: { fontSize: 12, color: Colors.text.secondary, marginTop: 2 },
  sellerContact: {
    width: 40, height: 40, borderRadius: 12, backgroundColor: Colors.primarySurface,
    alignItems: 'center', justifyContent: 'center',
  },
  offerAlert: {
    backgroundColor: Colors.warningSurface, borderRadius: 16, padding: 16, marginBottom: 20,
    borderWidth: 1, borderColor: Colors.warning + '40',
  },
  offerAlertHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 },
  offerAlertTitle: { fontSize: 14, fontWeight: '700', color: Colors.warning },
  offerAlertAmount: { fontSize: 24, fontWeight: '900', color: Colors.text.primary, marginBottom: 4 },
  offerAlertText: { fontSize: 13, color: Colors.text.secondary, marginBottom: 12 },
  offerAlertActions: { flexDirection: 'row', gap: 10 },
  negotiationEntry: {
    borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 1,
  },
  entryUser: { backgroundColor: Colors.primarySurface, borderColor: Colors.primary + '30', alignSelf: 'flex-end', width: '90%' },
  entryRecycler: { backgroundColor: Colors.secondarySurface, borderColor: Colors.secondary + '30', alignSelf: 'flex-start', width: '90%' },
  entryTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  entryFrom: { fontSize: 12, fontWeight: '700', color: Colors.text.secondary },
  entryAmount: { fontSize: 14, fontWeight: '800', color: Colors.text.primary },
  entryMessage: { fontSize: 13, color: Colors.text.primary, lineHeight: 18, marginBottom: 4 },
  entryTime: { fontSize: 11, color: Colors.text.tertiary },
  bottomAction: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: Colors.surface, padding: 16, paddingBottom: 32,
    flexDirection: 'row', alignItems: 'center', gap: 16,
    borderTopWidth: 1, borderTopColor: Colors.border,
    shadowColor: '#000', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.08, shadowRadius: 12, elevation: 10,
  },
  bottomPrice: { flex: 1 },
  bottomPriceLabel: { fontSize: 12, color: Colors.text.secondary },
  bottomPriceValue: { fontSize: 20, fontWeight: '800', color: Colors.primary },
  offerBtn: { paddingHorizontal: 32 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' },
  modal: {
    backgroundColor: Colors.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28,
    padding: 24, paddingBottom: 40,
  },
  modalHandle: {
    width: 40, height: 4, borderRadius: 2, backgroundColor: Colors.border,
    alignSelf: 'center', marginBottom: 20,
  },
  modalTitle: { fontSize: 20, fontWeight: '800', color: Colors.text.primary, marginBottom: 4 },
  modalSubtitle: { fontSize: 13, color: Colors.text.secondary, marginBottom: 24 },
  inputLabel: { fontSize: 13, fontWeight: '600', color: Colors.text.primary, marginBottom: 8 },
  offerInputWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.background, borderWidth: 1.5, borderColor: Colors.border, borderRadius: 12,
    paddingHorizontal: 14, marginBottom: 16,
  },
  nairaSign: { fontSize: 18, fontWeight: '700', color: Colors.text.secondary, marginRight: 4 },
  offerInput: { flex: 1, fontSize: 20, fontWeight: '700', color: Colors.text.primary, paddingVertical: 14 },
  messageInput: {
    backgroundColor: Colors.background, borderWidth: 1.5, borderColor: Colors.border, borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: Colors.text.primary,
    marginBottom: 20, minHeight: 80, textAlignVertical: 'top',
  },
  modalActions: { flexDirection: 'row', gap: 12 },
});
