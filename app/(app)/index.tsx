import React, { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Image,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../constants/colors';
import { useAuthStore } from '../../store/auth';
import { listingService } from '../../services/listing.service';
import api from '../../services/api';
import { StatCard } from '../../components/home/StatCard';
import { ActionCard } from '../../components/home/ActionCard';
import { ListingCard } from '../../components/listings/ListingCard';
import { LeaderboardEntry } from '../../types';

const GREETINGS = ['Hello', 'Hi there', 'Good day', 'Hey', 'Welcome back'];

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function HomeScreen() {
  const { user } = useAuthStore();
  const isRecycler = user?.role === 'recycler';

  const { data: listings, isLoading: listingsLoading, refetch: refetchListings } = useQuery({
    queryKey: ['listings', 'recent'],
    queryFn: () => listingService.getAll(),
    select: (data) => data.slice(0, 4),
  });

  const { data: myListings, refetch: refetchMine } = useQuery({
    queryKey: ['listings', 'mine', user?.id],
    queryFn: () => listingService.getByUser(user!.id),
    enabled: !!user && !isRecycler,
  });

  const { data: leaderboard } = useQuery({
    queryKey: ['leaderboard'],
    queryFn: async () => {
      const { data } = await api.get('/leaderboard');
      return data as LeaderboardEntry[];
    },
  });

  const [refreshing, setRefreshing] = React.useState(false);
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([refetchListings(), refetchMine?.()]);
    setRefreshing(false);
  }, []);

  const activeListings = myListings?.filter((l) => l.status === 'available' || l.status === 'counter').length || 0;
  const totalEarned = myListings?.filter((l) => l.status === 'completed').reduce((sum, l) => sum + l.price, 0) || 0;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{getGreeting()},</Text>
            <Text style={styles.name} numberOfLines={1}>{user?.name?.split(' ')[0] ?? 'User'} 👋</Text>
          </View>
          <TouchableOpacity onPress={() => router.push('/(app)/profile')}>
            <Image source={{ uri: user?.avatar }} style={styles.avatar} />
          </TouchableOpacity>
        </View>

        {/* Stats */}
        {!isRecycler ? (
          <View style={styles.statsRow}>
            <StatCard
              label="Total Credits"
              value={`₦${(user?.credits ?? 0).toLocaleString()}`}
              icon="wallet-outline"
              gradient={[Colors.primary, Colors.primaryLight]}
              style={{ flex: 1 }}
            />
            <View style={styles.statSpacer} />
            <StatCard
              label="Weight Recycled"
              value={`${user?.totalWeight ?? 0} kg`}
              icon="scale-outline"
              gradient={[Colors.secondary, Colors.secondaryDark]}
              style={{ flex: 1 }}
            />
          </View>
        ) : (
          <View style={styles.statsRow}>
            <StatCard
              label="Total Collected"
              value={`${(user?.totalCollected ?? 0).toLocaleString()} kg`}
              icon="cube-outline"
              gradient={[Colors.secondary, '#0E9655']}
              style={{ flex: 1 }}
            />
            <View style={styles.statSpacer} />
            <StatCard
              label="Rating"
              value={`${user?.rating?.toFixed(1) ?? '0.0'} ⭐`}
              icon="star-outline"
              gradient={[Colors.warning, '#DC6803']}
              style={{ flex: 1 }}
            />
          </View>
        )}

        {/* Quick Actions */}
        <View style={styles.actionsCard}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            {!isRecycler ? (
              <>
                <ActionCard
                  label="New Pickup"
                  icon="add-circle-outline"
                  onPress={() => router.push('/(app)/listings/new')}
                  color={Colors.primary}
                  bg={Colors.primarySurface}
                />
                <ActionCard
                  label="My Listings"
                  icon="list-outline"
                  onPress={() => router.push('/(app)/requests')}
                  color={Colors.secondary}
                  bg={Colors.secondarySurface}
                  badge={activeListings}
                />
                <ActionCard
                  label="Browse Map"
                  icon="map-outline"
                  onPress={() => router.push('/(app)/map')}
                  color="#0BA5EC"
                  bg="#EFF8FF"
                />
                <ActionCard
                  label="Leaderboard"
                  icon="trophy-outline"
                  onPress={() => {}}
                  color={Colors.warning}
                  bg={Colors.warningSurface}
                />
              </>
            ) : (
              <>
                <ActionCard
                  label="Browse Map"
                  icon="map-outline"
                  onPress={() => router.push('/(app)/map')}
                  color="#0BA5EC"
                  bg="#EFF8FF"
                />
                <ActionCard
                  label="Available Waste"
                  icon="cube-outline"
                  onPress={() => router.push('/(app)/listings')}
                  color={Colors.primary}
                  bg={Colors.primarySurface}
                />
                <ActionCard
                  label="My Offers"
                  icon="pricetag-outline"
                  onPress={() => router.push('/(app)/requests')}
                  color={Colors.secondary}
                  bg={Colors.secondarySurface}
                />
                <ActionCard
                  label="My Profile"
                  icon="person-outline"
                  onPress={() => router.push('/(app)/profile')}
                  color="#667085"
                  bg="#F9FAFB"
                />
              </>
            )}
          </View>
        </View>

        {/* Recent Listings */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{isRecycler ? 'Available Nearby' : 'Recent Listings'}</Text>
            <TouchableOpacity onPress={() => router.push('/(app)/listings')}>
              <Text style={styles.seeAll}>See all</Text>
            </TouchableOpacity>
          </View>
          {listingsLoading ? (
            <View style={styles.loadingRow}>
              {[1, 2].map((i) => <View key={i} style={styles.skeleton} />)}
            </View>
          ) : listings && listings.length > 0 ? (
            listings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))
          ) : (
            <Text style={styles.empty}>No listings yet.</Text>
          )}
        </View>

        {/* Leaderboard (user view only) */}
        {!isRecycler && leaderboard && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>🏆 Leaderboard</Text>
            </View>
            {leaderboard.slice(0, 3).map((entry, i) => (
              <View key={entry.id} style={styles.leaderRow}>
                <Text style={[styles.rank, i === 0 && styles.rankGold, i === 1 && styles.rankSilver, i === 2 && styles.rankBronze]}>
                  #{entry.rank}
                </Text>
                <Image source={{ uri: entry.avatar }} style={styles.leaderAvatar} />
                <View style={styles.leaderInfo}>
                  <Text style={styles.leaderName}>{entry.userName}</Text>
                  <Text style={styles.leaderStats}>{entry.totalWeight} kg · ₦{entry.credits.toLocaleString()}</Text>
                </View>
                {user?.id === entry.userId && (
                  <View style={styles.youBadge}><Text style={styles.youBadgeText}>You</Text></View>
                )}
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  container: { padding: 20, paddingBottom: 40 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  greeting: { fontSize: 14, color: Colors.text.secondary, fontWeight: '500' },
  name: { fontSize: 24, fontWeight: '800', color: Colors.text.primary, maxWidth: 200 },
  avatar: {
    width: 48, height: 48, borderRadius: 16, backgroundColor: Colors.border,
    borderWidth: 2, borderColor: Colors.surface,
  },
  statsRow: { flexDirection: 'row', marginBottom: 16 },
  statSpacer: { width: 12 },
  actionsCard: {
    backgroundColor: Colors.surface, borderRadius: 20, padding: 16, marginBottom: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  actionsGrid: { flexDirection: 'row', justifyContent: 'space-around', paddingTop: 8 },
  section: { marginBottom: 16 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: Colors.text.primary, marginBottom: 2 },
  seeAll: { fontSize: 13, color: Colors.primary, fontWeight: '600' },
  loadingRow: { flexDirection: 'row', gap: 12 },
  skeleton: {
    flex: 1, height: 180, borderRadius: 16, backgroundColor: Colors.border,
  },
  empty: { color: Colors.text.secondary, fontSize: 14, textAlign: 'center', padding: 24 },
  leaderRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: Colors.surface, borderRadius: 14, padding: 12, marginBottom: 8,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1,
  },
  rank: { fontSize: 16, fontWeight: '800', color: Colors.text.tertiary, width: 28 },
  rankGold: { color: '#F79009' },
  rankSilver: { color: '#6B7280' },
  rankBronze: { color: '#B45309' },
  leaderAvatar: { width: 40, height: 40, borderRadius: 12, backgroundColor: Colors.border },
  leaderInfo: { flex: 1 },
  leaderName: { fontSize: 14, fontWeight: '700', color: Colors.text.primary },
  leaderStats: { fontSize: 12, color: Colors.text.secondary, marginTop: 1 },
  youBadge: {
    backgroundColor: Colors.primarySurface, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8,
  },
  youBadgeText: { fontSize: 11, color: Colors.primary, fontWeight: '700' },
});
