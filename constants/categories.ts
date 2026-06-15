import { WasteCategory } from '../types';

export interface CategoryMeta {
  label: string;
  icon: string;
  color: string;
  bg: string;
}

export const CATEGORIES: Record<WasteCategory, CategoryMeta> = {
  generic: { label: 'Generic', icon: 'recycle', color: '#0F766E', bg: '#ECFDF5' },
  paper: { label: 'Paper', icon: 'newspaper-outline', color: '#0F766E', bg: '#ECFDF5' },
  glass: { label: 'Glass', icon: 'wine-outline', color: '#0E7490', bg: '#ECFEFF' },
  textile: { label: 'Textile', icon: 'shirt-outline', color: '#0D9488', bg: '#F0FDFA' },
  furniture: { label: 'Furniture', icon: 'bed-outline', color: '#115E59', bg: '#F0FDFA' },
  'e-waste': { label: 'E-Waste', icon: 'phone-portrait-outline', color: '#334155', bg: '#F8FAFC' },
  batteries: { label: 'Batteries', icon: 'battery-charging-outline', color: '#15803D', bg: '#F0FDF4' },
  plastic: { label: 'Plastic', icon: 'cube-outline', color: '#0F766E', bg: '#ECFDF5' },
  metal: { label: 'Metal', icon: 'construct-outline', color: '#475569', bg: '#F8FAFC' },
};

export const CATEGORY_LIST: WasteCategory[] = [
  'generic',
  'paper',
  'glass',
  'textile',
  'furniture',
  'e-waste',
  'batteries',
  'plastic',
  'metal',
];

export const RECYCLER_PREFERENCES = [
  'Distance',
  'Quantity',
  'Price',
  'Availability',
  'Waste Composition',
];
