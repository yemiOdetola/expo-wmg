import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Listing } from '../../types';

interface MapNativeViewProps {
  listings: Listing[];
  markerColors: Record<string, string>;
  onMarkerPress: (listing: Listing) => void;
  onMapPress: () => void;
}

export function MapNativeView(_: MapNativeViewProps) {
  return <View style={styles.map} />;
}

const styles = StyleSheet.create({
  map: { flex: 1 },
});
