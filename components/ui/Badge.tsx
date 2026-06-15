import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Colors } from '../../constants/colors';
import { CATEGORIES } from '../../constants/categories';
import { ListingStatus, WasteCategory } from '../../types';

interface StatusBadgeProps {
  status: ListingStatus;
  style?: ViewStyle;
}

export function StatusBadge({ status, style }: StatusBadgeProps) {
  const labels: Record<ListingStatus, string> = {
    available: 'Available',
    accepted: 'Accepted',
    rejected: 'Rejected',
    counter: 'Negotiating',
    completed: 'Completed',
  };

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: Colors.statusBg[status] },
        style,
      ]}
    >
      <View style={[styles.dot, { backgroundColor: Colors.status[status] }]} />
      <Text style={[styles.text, { color: Colors.status[status] }]}>
        {labels[status]}
      </Text>
    </View>
  );
}

interface CategoryBadgeProps {
  category: WasteCategory;
  style?: ViewStyle;
}

export function CategoryBadge({ category, style }: CategoryBadgeProps) {
  const meta = CATEGORIES[category] || CATEGORIES.generic;

  return (
    <View style={[styles.badge, { backgroundColor: meta.bg }, style]}>
      <Text style={[styles.text, { color: meta.color }]}>{meta.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 5,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
  },
});
