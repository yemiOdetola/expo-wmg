import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Listing } from '../../types';
import { Colors } from '../../constants/colors';
import { CATEGORIES } from '../../constants/categories';
import { StatusBadge } from '../ui/Badge';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2;

const LOCAL_LISTING_IMAGES = {
  generic: require('../../assets/images/listings/generic.jpg'),
  paper: require('../../assets/images/listings/paper.jpg'),
  glass: require('../../assets/images/listings/glass.jpg'),
  plastic: require('../../assets/images/listings/plastic.jpg'),
  metal: require('../../assets/images/listings/metal.jpg'),
} as const;

type LocalListingImageKey = keyof typeof LOCAL_LISTING_IMAGES;

const CATEGORY_LOCAL_KEY: Partial<Record<Listing['category'], LocalListingImageKey>> = {
  generic: 'generic',
  paper: 'paper',
  glass: 'glass',
  plastic: 'plastic',
  metal: 'metal',
  textile: 'generic',
  furniture: 'generic',
  'e-waste': 'generic',
  batteries: 'generic',
};

const resolveListingImageSource = (listing: Listing) => {
  const explicitLocal = typeof listing.image === 'string' && listing.image.startsWith('local:');
  if (explicitLocal) {
    const localKey = listing.image.replace('local:', '') as LocalListingImageKey;
    return LOCAL_LISTING_IMAGES[localKey] || LOCAL_LISTING_IMAGES.generic;
  }

  const categoryKey = CATEGORY_LOCAL_KEY[listing.category] || 'generic';
  return LOCAL_LISTING_IMAGES[categoryKey];
};

interface ListingCardProps {
  listing: Listing;
  compact?: boolean;
}

export function ListingCard({ listing, compact = false }: ListingCardProps) {
  const meta = CATEGORIES[listing.category] || CATEGORIES.generic;
  const [imageFailed, setImageFailed] = React.useState(false);
  const resolvedSource = resolveListingImageSource(listing);
  const shouldUseUri = typeof resolvedSource === 'object' && 'uri' in resolvedSource;

  const handlePress = () => {
    router.push(`/(app)/listings/${listing.id}`);
  };

  if (compact) {
    return (
      <TouchableOpacity style={styles.compactCard} onPress={handlePress} activeOpacity={0.85}>
        {imageFailed ? (
          <View style={styles.imageFallback}>
            <Ionicons name={meta.icon as any} size={26} color={meta.color} />
            <Text style={[styles.imageFallbackText, { color: meta.color }]}>{meta.label}</Text>
          </View>
        ) : (
          <Image
            source={resolvedSource}
            style={styles.compactImage}
            onError={shouldUseUri ? () => setImageFailed(true) : undefined}
          />
        )}
        <View style={styles.compactBody}>
          <View style={[styles.categoryPill, { backgroundColor: meta.bg }]}>
            <Ionicons name={meta.icon as any} size={10} color={meta.color} />
            <Text style={[styles.categoryText, { color: meta.color }]}>{meta.label}</Text>
          </View>
          <Text style={styles.compactTitle} numberOfLines={2}>{listing.title}</Text>
          <View style={styles.compactFooter}>
            <Text style={styles.price}>₦{listing.price.toLocaleString()}</Text>
            <Text style={styles.weight}>{listing.weight}kg</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity style={styles.card} onPress={handlePress} activeOpacity={0.85}>
      {imageFailed ? (
        <View style={styles.imageFallback}>
          <Ionicons name={meta.icon as any} size={30} color={meta.color} />
          <Text style={[styles.imageFallbackText, { color: meta.color }]}>{meta.label}</Text>
        </View>
      ) : (
        <Image
          source={resolvedSource}
          style={styles.image}
          onError={shouldUseUri ? () => setImageFailed(true) : undefined}
        />
      )}
      <View style={styles.imageBadge}>
        <StatusBadge status={listing.status} />
      </View>
      <View style={styles.body}>
        <View style={styles.categoryRow}>
          <View style={[styles.categoryPill, { backgroundColor: meta.bg }]}>
            <Ionicons name={meta.icon as any} size={11} color={meta.color} />
            <Text style={[styles.categoryText, { color: meta.color }]}>{meta.label}</Text>
          </View>
          <Text style={styles.time}>{dayjs(listing.createdAt).fromNow()}</Text>
        </View>
        <Text style={styles.title} numberOfLines={2}>{listing.title}</Text>
        <Text style={styles.description} numberOfLines={1}>{listing.description}</Text>
        <View style={styles.footer}>
          <View style={styles.priceRow}>
            <Text style={styles.price}>₦{listing.price.toLocaleString()}</Text>
            <View style={styles.weightRow}>
              <Ionicons name="scale-outline" size={12} color={Colors.text.secondary} />
              <Text style={styles.weight}>{listing.weight}kg</Text>
            </View>
          </View>
          <View style={styles.userRow}>
            <Image source={{ uri: listing.userAvatar }} style={styles.avatar} />
            <Text style={styles.userName} numberOfLines={1}>{listing.userName}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  image: {
    width: '100%',
    height: 180,
    backgroundColor: Colors.borderLight,
  },
  imageFallback: {
    width: '100%',
    height: 180,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  imageFallbackText: {
    fontSize: 14,
    fontWeight: '700',
  },
  imageBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
  },
  body: {
    padding: 16,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
    gap: 4,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '600',
  },
  time: {
    fontSize: 12,
    color: Colors.text.tertiary,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: 6,
    lineHeight: 23,
  },
  description: {
    fontSize: 14,
    color: Colors.text.secondary,
    marginBottom: 12,
  },
  footer: {
    gap: 8,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  price: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.primary,
  },
  weightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  weight: {
    fontSize: 13,
    color: Colors.text.secondary,
    fontWeight: '500',
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  avatar: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.border,
  },
  userName: {
    fontSize: 13,
    color: Colors.text.secondary,
    fontWeight: '600',
  },
  // Compact variant
  compactCard: {
    width: CARD_WIDTH,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  compactImage: {
    width: '100%',
    height: 110,
    backgroundColor: Colors.borderLight,
  },
  compactBody: {
    padding: 10,
  },
  compactTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text.primary,
    marginTop: 4,
    marginBottom: 6,
    lineHeight: 18,
  },
  compactFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
