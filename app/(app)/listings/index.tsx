import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { Colors } from '../../../constants/colors';
import { listingService } from '../../../services/listing.service';
import { ListingCard } from '../../../components/listings/ListingCard';
import { EmptyState } from '../../../components/ui/EmptyState';
import { CATEGORIES, CATEGORY_LIST } from '../../../constants/categories';
import { WasteCategory } from '../../../types';
import { useAuthStore } from '../../../store/auth';

const STATUS_FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'available', label: 'Available' },
  { key: 'counter', label: 'Negotiating' },
  { key: 'accepted', label: 'Accepted' },
  { key: 'completed', label: 'Completed' },
];

export default function ListingsScreen() {
  const { user } = useAuthStore();
  const isRecycler = user?.role === 'recycler';

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<WasteCategory | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const { data: listings, isLoading, refetch } = useQuery({
    queryKey: ['listings'],
    queryFn: () => listingService.getAll(),
  });

  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const normalizedSearch = search.trim().toLowerCase();
  const filtered = listings?.filter((l) => {
    const matchSearch =
      normalizedSearch === '' ||
      l.title.toLowerCase().includes(normalizedSearch) ||
      l.description.toLowerCase().includes(normalizedSearch);
    const matchCat = categoryFilter === 'all' || l.category === categoryFilter;
    const matchStatus = statusFilter === 'all' || l.status === statusFilter;
    return matchSearch && matchCat && matchStatus;
  });
  const activeFilterCount =
    (normalizedSearch ? 1 : 0) +
    (categoryFilter !== 'all' ? 1 : 0) +
    (statusFilter !== 'all' ? 1 : 0);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Browse Listings</Text>
          <Text style={styles.count}>
            {filtered?.length ?? 0} item{(filtered?.length ?? 0) !== 1 ? 's' : ''} found
          </Text>
        </View>
        {!isRecycler && (
          <TouchableOpacity style={styles.addBtn} onPress={() => router.push('/(app)/listings/new')}>
            <Ionicons name="add" size={22} color="#fff" />
          </TouchableOpacity>
        )}
      </View>

      {/* Search */}
      <View style={styles.searchWrap}>
        <Ionicons name="search-outline" size={18} color={Colors.text.tertiary} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search listings..."
          placeholderTextColor={Colors.text.tertiary}
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color={Colors.text.tertiary} />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.filtersHeaderRow}>
        <Text style={styles.filtersTitle}>Filter Listings</Text>
        {activeFilterCount > 0 && (
          <TouchableOpacity
            style={styles.resetBtn}
            onPress={() => {
              setSearch('');
              setCategoryFilter('all');
              setStatusFilter('all');
            }}
          >
            <Text style={styles.resetBtnText}>Reset ({activeFilterCount})</Text>
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.filterLabel}>Category</Text>
      <View style={styles.filterRowContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterScroll}
          contentContainerStyle={styles.filterContent}
        >
          <TouchableOpacity
            style={[styles.filterChip, categoryFilter === 'all' && styles.filterChipActive]}
            onPress={() => setCategoryFilter('all')}
          >
            <Text
              numberOfLines={1}
              style={[styles.filterChipText, categoryFilter === 'all' && styles.filterChipTextActive]}
            >
              All
            </Text>
          </TouchableOpacity>
          {CATEGORY_LIST.map((cat) => {
            const meta = CATEGORIES[cat];
            const active = categoryFilter === cat;
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.filterChip, active && { backgroundColor: meta.bg, borderColor: meta.color }]}
                onPress={() => setCategoryFilter(active ? 'all' : cat)}
              >
                <Ionicons name={meta.icon as any} size={12} color={active ? meta.color : Colors.text.tertiary} />
                <Text numberOfLines={1} style={[styles.filterChipText, active && { color: meta.color }]}>
                  {meta.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <Text style={styles.filterLabel}>Status</Text>
      <View style={styles.filterRowContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.statusScroll}
          contentContainerStyle={styles.filterContent}
        >
          {STATUS_FILTERS.map((f) => (
            <TouchableOpacity
              key={f.key}
              style={[styles.statusChip, statusFilter === f.key && styles.statusChipActive]}
              onPress={() => setStatusFilter(f.key)}
            >
              <Text numberOfLines={1} style={[styles.statusChipText, statusFilter === f.key && styles.statusChipTextActive]}>
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Listings */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        renderItem={({ item }) => <ListingCard listing={item} />}
        ListEmptyComponent={
          !isLoading ? (
            <EmptyState
              icon="cube-outline"
              title={search ? 'No results found' : 'No listings yet'}
              description={search ? 'Try a different search term or filter.' : 'Be the first to post a waste listing!'}
              actionLabel={!isRecycler ? 'Post a Listing' : undefined}
              onAction={!isRecycler ? () => router.push('/(app)/listings/new') : undefined}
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
  },
  title: { fontSize: 28, fontWeight: '800', color: Colors.text.primary },
  count: { fontSize: 15, color: Colors.text.secondary, marginTop: 4 },
  addBtn: {
    width: 44, height: 44, borderRadius: 14, backgroundColor: Colors.primary,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: Colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4,
  },
  searchWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.surface, borderRadius: 14,
    marginHorizontal: 20, marginBottom: 12,
    paddingHorizontal: 14, paddingVertical: 12,
    borderWidth: 1, borderColor: Colors.border,
  },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, fontSize: 16, color: Colors.text.primary },
  filtersHeaderRow: {
    marginHorizontal: 20,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  filtersTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  resetBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: Colors.primarySurface,
  },
  resetBtnText: {
    fontSize: 13,
    color: Colors.primary,
    fontWeight: '700',
  },
  filterLabel: {
    marginHorizontal: 20,
    marginBottom: 6,
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text.secondary,
  },
  filterRowContainer: {
    minHeight: 48,
    marginBottom: 8,
  },
  filterScroll: { flexGrow: 0 },
  statusScroll: { flexGrow: 0 },
  filterContent: {
    paddingHorizontal: 20,
    paddingVertical: 2,
    alignItems: 'center',
  },
  filterChip: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    borderWidth: 1.5, borderColor: Colors.border, backgroundColor: Colors.surface,
    marginRight: 10,
  },
  filterChipActive: { backgroundColor: Colors.primarySurface, borderColor: Colors.primary },
  filterChipText: { fontSize: 13, color: Colors.text.secondary, fontWeight: '600' },
  filterChipTextActive: { color: Colors.primary, fontWeight: '700' },
  statusChip: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20,
    borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.surface,
    marginRight: 10,
  },
  statusChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  statusChipText: { fontSize: 13, color: Colors.text.secondary, fontWeight: '600' },
  statusChipTextActive: { color: '#fff', fontWeight: '600' },
  list: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 40 },
});
