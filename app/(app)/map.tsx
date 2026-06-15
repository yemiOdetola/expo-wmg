import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Platform,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Colors } from '../../constants/colors';
import { listingService } from '../../services/listing.service';
import { CATEGORIES } from '../../constants/categories';
import { Listing } from '../../types';
import { StatusBadge, CategoryBadge } from '../../components/ui/Badge';
import { MapNativeView } from '../../components/map/MapNativeView';

const { height } = Dimensions.get('window');

export default function MapScreen() {
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [showList, setShowList] = useState(false);

  const { data: listings } = useQuery({
    queryKey: ['listings'],
    queryFn: () => listingService.getAll(),
    select: (data) => data.filter((l) => l.status === 'available' || l.status === 'counter'),
  });

  const markerColors: Record<string, string> = {
    paper: '#2E90FA',
    plastic: '#C026D3',
    glass: '#0BA5EC',
    textile: '#CA8A04',
    furniture: '#EA580C',
    'e-waste': '#475569',
    batteries: '#16A34A',
    metal: '#6B7280',
    generic: '#5341C4',
  };

  const handleMarkerPress = (listing: Listing) => {
    setSelectedListing(listing);
    setShowList(false);
  };

  if (Platform.OS === 'web') {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.title}>Map View</Text>
          <Text style={styles.subtitle}>{listings?.length ?? 0} active listings</Text>
        </View>

        {/* Fallback: List of listings with location */}
        <ScrollView contentContainerStyle={styles.listContainer} showsVerticalScrollIndicator={false}>
          <View style={styles.mapPlaceholder}>
            <Ionicons name="map-outline" size={48} color={Colors.primary} />
            <Text style={styles.mapPlaceholderText}>Map requires device</Text>
            <Text style={styles.mapPlaceholderSub}>Browse listings by location below</Text>
          </View>
          {listings?.map((listing) => {
            const meta = CATEGORIES[listing.category] || CATEGORIES.generic;
            return (
              <TouchableOpacity
                key={listing.id}
                style={styles.listingRow}
                onPress={() => router.push(`/(app)/listings/${listing.id}`)}
                activeOpacity={0.8}
              >
                <Image source={{ uri: listing.image }} style={styles.listingThumb} />
                <View style={styles.listingInfo}>
                  <View style={styles.listingTopRow}>
                    <CategoryBadge category={listing.category} />
                    <StatusBadge status={listing.status} />
                  </View>
                  <Text style={styles.listingTitle} numberOfLines={1}>{listing.title}</Text>
                  <View style={styles.listingMeta}>
                    <Ionicons name="location-outline" size={12} color={Colors.text.tertiary} />
                    <Text style={styles.listingLocation} numberOfLines={1}>{listing.location?.address}</Text>
                  </View>
                  <Text style={styles.listingPrice}>₦{listing.price.toLocaleString()} · {listing.weight}kg</Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color={Colors.text.tertiary} />
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.flex}>
      <MapNativeView
        listings={listings ?? []}
        markerColors={markerColors}
        onMarkerPress={handleMarkerPress}
        onMapPress={() => setSelectedListing(null)}
      />

      {/* Top overlay */}
      <SafeAreaView style={styles.overlay} edges={['top']} pointerEvents="box-none">
        <View style={styles.topBar}>
          <View style={styles.topBarLeft}>
            <Text style={styles.overlayTitle}>Nearby Listings</Text>
            <Text style={styles.overlayCount}>{listings?.length ?? 0} available</Text>
          </View>
          <TouchableOpacity
            style={styles.listToggle}
            onPress={() => { setShowList(!showList); setSelectedListing(null); }}
          >
            <Ionicons name={showList ? 'map-outline' : 'list-outline'} size={20} color={Colors.primary} />
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      {/* Selected listing card */}
      {selectedListing && !showList && (
        <View style={styles.listingCard}>
          <Image source={{ uri: selectedListing.image }} style={styles.cardImage} />
          <View style={styles.cardBody}>
            <CategoryBadge category={selectedListing.category} />
            <Text style={styles.cardTitle} numberOfLines={2}>{selectedListing.title}</Text>
            <View style={styles.cardMeta}>
              <Text style={styles.cardPrice}>₦{selectedListing.price.toLocaleString()}</Text>
              <Text style={styles.cardWeight}>{selectedListing.weight} kg</Text>
            </View>
            <Text style={styles.cardLocation} numberOfLines={1}>
              <Ionicons name="location-outline" size={11} color={Colors.text.tertiary} />
              {' '}{selectedListing.location?.address}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.cardAction}
            onPress={() => router.push(`/(app)/listings/${selectedListing.id}`)}
          >
            <Ionicons name="arrow-forward" size={18} color={Colors.primary} />
          </TouchableOpacity>
        </View>
      )}

      {/* List overlay */}
      {showList && (
        <View style={styles.listOverlay}>
          <View style={styles.listHandle} />
          <ScrollView showsVerticalScrollIndicator={false}>
            {listings?.map((listing) => (
              <TouchableOpacity
                key={listing.id}
                style={styles.listRow}
                onPress={() => router.push(`/(app)/listings/${listing.id}`)}
                activeOpacity={0.8}
              >
                <Image source={{ uri: listing.image }} style={styles.listThumb} />
                <View style={styles.listInfo}>
                  <Text style={styles.listTitle} numberOfLines={1}>{listing.title}</Text>
                  <Text style={styles.listSubtitle}>{listing.location?.address}</Text>
                  <Text style={styles.listPrice}>₦{listing.price.toLocaleString()} · {listing.weight}kg</Text>
                </View>
                <Ionicons name="chevron-forward" size={14} color={Colors.text.tertiary} />
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 },
  title: { fontSize: 24, fontWeight: '800', color: Colors.text.primary },
  subtitle: { fontSize: 13, color: Colors.text.secondary, marginTop: 2 },
  listContainer: { padding: 16, paddingBottom: 40 },
  mapPlaceholder: {
    alignItems: 'center', justifyContent: 'center', padding: 32,
    backgroundColor: Colors.primarySurface, borderRadius: 16, marginBottom: 16, gap: 8,
  },
  mapPlaceholderText: { fontSize: 16, fontWeight: '700', color: Colors.text.primary },
  mapPlaceholderSub: { fontSize: 13, color: Colors.text.secondary },
  listingRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: Colors.surface, borderRadius: 14, padding: 12, marginBottom: 10,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
  },
  listingThumb: { width: 60, height: 60, borderRadius: 10, backgroundColor: Colors.border },
  listingInfo: { flex: 1, gap: 4 },
  listingTopRow: { flexDirection: 'row', gap: 6 },
  listingTitle: { fontSize: 13, fontWeight: '700', color: Colors.text.primary },
  listingMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  listingLocation: { fontSize: 11, color: Colors.text.tertiary, flex: 1 },
  listingPrice: { fontSize: 12, fontWeight: '700', color: Colors.primary },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0 },
  topBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginHorizontal: 16, marginTop: 8,
    backgroundColor: Colors.surface, borderRadius: 16, padding: 14,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4,
  },
  topBarLeft: {},
  overlayTitle: { fontSize: 16, fontWeight: '700', color: Colors.text.primary },
  overlayCount: { fontSize: 12, color: Colors.text.secondary },
  listToggle: {
    width: 40, height: 40, borderRadius: 12, backgroundColor: Colors.primarySurface,
    alignItems: 'center', justifyContent: 'center',
  },
  listingCard: {
    position: 'absolute', bottom: 32, left: 16, right: 16,
    backgroundColor: Colors.surface, borderRadius: 16, overflow: 'hidden',
    flexDirection: 'row',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 12, elevation: 8,
  },
  cardImage: { width: 80, height: 80, backgroundColor: Colors.border },
  cardBody: { flex: 1, padding: 12, gap: 4 },
  cardTitle: { fontSize: 13, fontWeight: '700', color: Colors.text.primary },
  cardMeta: { flexDirection: 'row', gap: 10 },
  cardPrice: { fontSize: 14, fontWeight: '800', color: Colors.primary },
  cardWeight: { fontSize: 12, color: Colors.text.secondary, fontWeight: '500' },
  cardLocation: { fontSize: 11, color: Colors.text.tertiary },
  cardAction: {
    width: 40, alignItems: 'center', justifyContent: 'center',
    backgroundColor: Colors.primarySurface,
  },
  listOverlay: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    height: height * 0.45,
    backgroundColor: Colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 16, paddingBottom: 40,
    shadowColor: '#000', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.1, shadowRadius: 12, elevation: 10,
  },
  listHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: Colors.border, alignSelf: 'center', marginBottom: 16 },
  listRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: Colors.borderLight,
  },
  listThumb: { width: 50, height: 50, borderRadius: 10, backgroundColor: Colors.border },
  listInfo: { flex: 1 },
  listTitle: { fontSize: 13, fontWeight: '700', color: Colors.text.primary },
  listSubtitle: { fontSize: 11, color: Colors.text.tertiary, marginTop: 2 },
  listPrice: { fontSize: 12, fontWeight: '700', color: Colors.primary, marginTop: 2 },
});
