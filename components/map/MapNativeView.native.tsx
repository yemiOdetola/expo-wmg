import React from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import { CATEGORIES } from '../../constants/categories';
import { Colors } from '../../constants/colors';
import { Listing } from '../../types';

interface MapNativeViewProps {
  listings: Listing[];
  markerColors: Record<string, string>;
  onMarkerPress: (listing: Listing) => void;
  onMapPress: () => void;
}

export function MapNativeView({
  listings,
  markerColors,
  onMarkerPress,
  onMapPress,
}: MapNativeViewProps) {
  return (
    <MapView
      style={styles.map}
      initialRegion={{
        latitude: 6.5244,
        longitude: 3.3792,
        latitudeDelta: 0.15,
        longitudeDelta: 0.15,
      }}
      onPress={onMapPress}
    >
      {listings.map((listing) => (
        <Marker
          key={listing.id}
          coordinate={{
            latitude: listing.location?.lat || 6.5244,
            longitude: listing.location?.lng || 3.3792,
          }}
          onPress={() => onMarkerPress(listing)}
        >
          <View style={[styles.marker, { backgroundColor: markerColors[listing.category] || Colors.primary }]}>
            <Ionicons
              name={(CATEGORIES[listing.category]?.icon as any) || 'cube-outline'}
              size={14}
              color="#fff"
            />
          </View>
        </Marker>
      ))}
    </MapView>
  );
}

const styles = StyleSheet.create({
  map: { flex: 1 },
  marker: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
});
