import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  RefreshControl,
  FlatList,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Colors } from '../../constants/colors';
import { listingService } from '../../services/listing.service';
import { useAuthStore } from '../../store/auth';
import { StatusBadge, CategoryBadge } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { Listing } from '../../types';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

type Tab = 'active' | 'completed' | 'all';

function RequestCard({ listing, isOwner }: { listing: Listing; isOwner: boolean }) {
  const qc = useQueryClient();

  const acceptMutation = useMutation({
    mutationFn: () => listingService.acceptOffer(listing.id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['myListings'] });
      Alert.alert('Accepted!', 'You have accepted the offer.');
    },
    onError: (err: any) => Alert.alert('Error', err.message),
  });

  const formatNaira = (n: number) => `₦${n.toLocaleString()}`;

  return (
    <View style={styles.card}>
      <TouchableOpacity
        style={styles.cardTop}
        onPress={() => router.push(`/(app)/listings/${listing.id}`)}
        activeOpacity={0.8}
      >
        <Image source={{ uri: listing.image }} style={styles.cardImage} />
        <View style={styles.cardInfo}>
          <CategoryBadge category={listing.category} />
          <Text style={styles.cardTitle} numberOfLines={2}>{listing.title}</Text>
          <View style={styles.cardMeta}>
            <Text style={styles.cardPrice}>{formatNaira(listing.price)}</Text>
            <Text style={styles.cardWeight}>{listing.weight} kg</Text>
          </View>
        </View>
        <StatusBadge status={listing.status} />
      </TouchableOpacity>

      {/* Counter offer alert */}
      {listing.status === 'counter' && listing.counterOffer && isOwner && (
        <View style={styles.counterOfferRow}>
          <View style={styles.counterOfferInfo}>
            <Text style={styles.counterLabel}>Counter Offer</Text>
            <Text style={styles.counterAmount}>{formatNaira(listing.counterOffer)}</Text>
          </View>
          <View style={styles.counterActions}>
            <TouchableOpacity
              style={styles.acceptBtn}
              onPress={() => acceptMutation.mutate()}
            >
              <Ionicons name="checkmark" size={16} color="#fff" />
              <Text style={styles.acceptBtnText}>Accept</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.declineBtn}>
              <Text style={styles.declineBtnText}>Decline</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Negotiation timeline */}
      {listing.negotiationHistory && listing.negotiationHistory.length > 0 && (
        <View style={styles.history}>
          <Text style={styles.historyLabel}>Negotiation ({listing.negotiationHistory.length} messages)</Text>
          {listing.negotiationHistory.slice(-2).map((entry) => (
            <View key={entry.id} style={[styles.historyEntry, entry.from === 'user' ? styles.entryUser : styles.entryRecycler]}>
              <Text style={styles.entryFrom}>{entry.from === 'user' ? 'You' : 'Recycler'} · {dayjs(entry.timestamp).fromNow()}</Text>
              <Text style={styles.entryMessage}>{entry.message}</Text>
              <Text style={styles.entryOffer}>{formatNaira(entry.offer)}</Text>
            </View>
          ))}
        </View>
      )}

      <View style={styles.cardFooter}>
        <Text style={styles.cardDate}>Posted {dayjs(listing.createdAt).fromNow()}</Text>
        <TouchableOpacity
          style={styles.viewBtn}
          onPress={() => router.push(`/(app)/listings/${listing.id}`)}
        >
          <Text style={styles.viewBtnText}>View Details</Text>
          <Ionicons name="arrow-forward" size={13} color={Colors.primary} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function RequestsScreen() {
  const { user } = useAuthStore();
  const isRecycler = user?.role === 'recycler';
  const [tab, setTab] = useState<Tab>('active');

  const { data: listings, isLoading, refetch } = useQuery({
    queryKey: ['myListings', user?.id],
    queryFn: () => listingService.getByUser(user!.id),
    enabled: !!user,
  });

  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const filtered = listings?.filter((l) => {
    if (tab === 'active') return ['available', 'counter', 'accepted'].includes(l.status);
    if (tab === 'completed') return ['completed', 'rejected'].includes(l.status);
    return true;
  });

  const activeCount = listings?.filter((l) => ['available', 'counter', 'accepted'].includes(l.status)).length || 0;
  const completedCount = listings?.filter((l) => ['completed'].includes(l.status)).length || 0;

  const totalEarned = listings
    ?.filter((l) => l.status === 'completed')
    .reduce((sum, l) => sum + l.price, 0) || 0;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>{isRecycler ? 'My Offers' : 'My Listings'}</Text>
        {!isRecycler && (
          <TouchableOpacity style={styles.addBtn} onPress={() => router.push('/(app)/listings/new')}>
            <Ionicons name="add" size={22} color="#fff" />
          </TouchableOpacity>
        )}
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{listings?.length ?? 0}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={[styles.statBox, styles.statBoxMiddle]}>
          <Text style={[styles.statValue, { color: Colors.primary }]}>{activeCount}</Text>
          <Text style={styles.statLabel}>Active</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statValue, { color: Colors.secondary }]}>₦{(totalEarned / 1000).toFixed(0)}k</Text>
          <Text style={styles.statLabel}>Earned</Text>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {(['active', 'completed', 'all'] as Tab[]).map((t) => (
          <TouchableOpacity
            key={t}
            style={[styles.tab, tab === t && styles.tabActive]}
            onPress={() => setTab(t)}
          >
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </Text>
            {t === 'active' && activeCount > 0 && (
              <View style={styles.tabBadge}><Text style={styles.tabBadgeText}>{activeCount}</Text></View>
            )}
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        renderItem={({ item }) => <RequestCard listing={item} isOwner={!isRecycler} />}
        ListEmptyComponent={
          !isLoading ? (
            <EmptyState
              icon={isRecycler ? 'pricetag-outline' : 'cube-outline'}
              title={tab === 'active' ? 'No active listings' : 'Nothing here yet'}
              description={
                isRecycler
                  ? 'Browse listings and make offers to see them here.'
                  : "You haven't posted any waste listings yet."
              }
              actionLabel={!isRecycler ? 'Post Your First Listing' : 'Browse Listings'}
              onAction={() =>
                router.push(isRecycler ? '/(app)/listings' : '/(app)/listings/new')
              }
            />
          ) : null
        }
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12,
  },
  title: { fontSize: 24, fontWeight: '800', color: Colors.text.primary },
  addBtn: {
    width: 44, height: 44, borderRadius: 14, backgroundColor: Colors.primary,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: Colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4,
  },
  statsRow: {
    flexDirection: 'row', marginHorizontal: 20, marginBottom: 12,
    backgroundColor: Colors.surface, borderRadius: 16, overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  statBox: { flex: 1, padding: 14, alignItems: 'center' },
  statBoxMiddle: { borderLeftWidth: 1, borderRightWidth: 1, borderColor: Colors.borderLight },
  statValue: { fontSize: 20, fontWeight: '800', color: Colors.text.primary },
  statLabel: { fontSize: 11, color: Colors.text.secondary, marginTop: 2, fontWeight: '500' },
  tabs: {
    flexDirection: 'row', marginHorizontal: 20, marginBottom: 8,
    backgroundColor: Colors.borderLight, borderRadius: 12, padding: 4,
  },
  tab: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 10, flexDirection: 'row', justifyContent: 'center', gap: 6 },
  tabActive: { backgroundColor: Colors.surface, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 },
  tabText: { fontSize: 13, color: Colors.text.secondary, fontWeight: '600' },
  tabTextActive: { color: Colors.text.primary },
  tabBadge: { backgroundColor: Colors.primary, borderRadius: 8, paddingHorizontal: 5, paddingVertical: 1 },
  tabBadgeText: { fontSize: 10, color: '#fff', fontWeight: '700' },
  list: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 40 },
  card: {
    backgroundColor: Colors.surface, borderRadius: 16, marginBottom: 14, overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  cardTop: { flexDirection: 'row', padding: 12, gap: 12, alignItems: 'flex-start' },
  cardImage: { width: 70, height: 70, borderRadius: 12, backgroundColor: Colors.border },
  cardInfo: { flex: 1, gap: 4 },
  cardTitle: { fontSize: 14, fontWeight: '700', color: Colors.text.primary },
  cardMeta: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  cardPrice: { fontSize: 15, fontWeight: '800', color: Colors.primary },
  cardWeight: { fontSize: 12, color: Colors.text.secondary, fontWeight: '500' },
  counterOfferRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 12, backgroundColor: Colors.warningSurface, borderTopWidth: 1, borderBottomWidth: 1, borderColor: Colors.warning + '30',
  },
  counterOfferInfo: {},
  counterLabel: { fontSize: 11, color: Colors.warning, fontWeight: '700', textTransform: 'uppercase' },
  counterAmount: { fontSize: 18, fontWeight: '800', color: Colors.text.primary },
  counterActions: { flexDirection: 'row', gap: 8 },
  acceptBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: Colors.secondary, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10,
  },
  acceptBtnText: { fontSize: 13, color: '#fff', fontWeight: '700' },
  declineBtn: {
    paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10,
    borderWidth: 1, borderColor: Colors.border,
  },
  declineBtnText: { fontSize: 13, color: Colors.text.secondary, fontWeight: '600' },
  history: { padding: 12, borderTopWidth: 1, borderTopColor: Colors.borderLight },
  historyLabel: { fontSize: 11, color: Colors.text.tertiary, fontWeight: '600', textTransform: 'uppercase', marginBottom: 8 },
  historyEntry: { borderRadius: 10, padding: 8, marginBottom: 6, borderWidth: 1 },
  entryUser: { backgroundColor: Colors.primarySurface, borderColor: Colors.primary + '20' },
  entryRecycler: { backgroundColor: Colors.secondarySurface, borderColor: Colors.secondary + '20' },
  entryFrom: { fontSize: 11, color: Colors.text.tertiary, marginBottom: 2 },
  entryMessage: { fontSize: 13, color: Colors.text.primary },
  entryOffer: { fontSize: 13, fontWeight: '700', color: Colors.text.primary, marginTop: 2 },
  cardFooter: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 12, paddingVertical: 10, borderTopWidth: 1, borderTopColor: Colors.borderLight,
  },
  cardDate: { fontSize: 12, color: Colors.text.tertiary },
  viewBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  viewBtnText: { fontSize: 13, color: Colors.primary, fontWeight: '600' },
});
