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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useMutation } from '@tanstack/react-query';
import { Colors } from '../../constants/colors';
import { useAuthStore } from '../../store/auth';
import { authService } from '../../services/auth.service';
import { CATEGORIES } from '../../constants/categories';
import { WasteCategory } from '../../types';
import { Button } from '../../components/ui/Button';

function SettingRow({
  icon,
  label,
  value,
  onPress,
  danger,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value?: string;
  onPress?: () => void;
  danger?: boolean;
}) {
  return (
    <TouchableOpacity style={styles.settingRow} onPress={onPress} activeOpacity={0.7}>
      <View style={[styles.settingIcon, danger && styles.settingIconDanger]}>
        <Ionicons name={icon} size={18} color={danger ? Colors.error : Colors.primary} />
      </View>
      <Text style={[styles.settingLabel, danger && styles.settingLabelDanger]}>{label}</Text>
      {value && <Text style={styles.settingValue}>{value}</Text>}
      {onPress && <Ionicons name="chevron-forward" size={16} color={Colors.text.tertiary} />}
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const { user, logout, updateUser } = useAuthStore();
  const isRecycler = user?.role === 'recycler';
  const [editModal, setEditModal] = useState(false);
  const [editName, setEditName] = useState(user?.name ?? '');
  const [editPhone, setEditPhone] = useState(user?.phone ?? '');
  const [editCompany, setEditCompany] = useState(user?.company ?? '');

  const updateMutation = useMutation({
    mutationFn: () =>
      authService.updateProfile(user!.id, {
        name: editName.trim(),
        phone: editPhone.trim(),
        ...(isRecycler && { company: editCompany.trim() }),
      }),
    onSuccess: ({ user: updated }) => {
      updateUser(updated);
      setEditModal(false);
      Alert.alert('Updated', 'Your profile has been updated.');
    },
    onError: (err: any) => Alert.alert('Error', err.message),
  });

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/(auth)');
        },
      },
    ]);
  };

  if (!user) return null;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>
        {/* Hero */}
        <LinearGradient
          colors={[Colors.primaryDark, Colors.primary]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <View style={styles.avatarWrap}>
            <Image source={{ uri: user.avatar }} style={styles.avatar} />
            <View style={styles.roleBadge}>
              <Ionicons
                name={isRecycler ? 'business' : 'home'}
                size={12}
                color="#fff"
              />
            </View>
          </View>
          <Text style={styles.heroName}>{user.name}</Text>
          <Text style={styles.heroRole}>{isRecycler ? user.company || 'Recycling Company' : 'Household Recycler'}</Text>
          <View style={styles.heroMeta}>
            <Ionicons name="mail-outline" size={13} color="rgba(255,255,255,0.7)" />
            <Text style={styles.heroEmail}>{user.email}</Text>
          </View>
        </LinearGradient>

        {/* Stats */}
        {isRecycler ? (
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{(user.totalCollected ?? 0).toLocaleString()}</Text>
              <Text style={styles.statLabel}>kg Collected</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={[styles.statValue, { color: Colors.warning }]}>
                {user.rating?.toFixed(1) ?? '0.0'} ⭐
              </Text>
              <Text style={styles.statLabel}>Rating</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={[styles.statValue, { color: Colors.secondary }]}>
                {user.pickupsCompleted ?? 0}
              </Text>
              <Text style={styles.statLabel}>Pickups</Text>
            </View>
          </View>
        ) : (
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={[styles.statValue, { color: Colors.primary }]}>
                ₦{(user.credits ?? 0).toLocaleString()}
              </Text>
              <Text style={styles.statLabel}>Credits</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={[styles.statValue, { color: Colors.secondary }]}>
                {user.totalWeight ?? 0} kg
              </Text>
              <Text style={styles.statLabel}>Recycled</Text>
            </View>
          </View>
        )}

        {/* Categories (recycler) */}
        {isRecycler && user.category && user.category.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Accepted Materials</Text>
            <View style={styles.chipRow}>
              {user.category.map((cat) => {
                const meta = CATEGORIES[cat as WasteCategory];
                if (!meta) return null;
                return (
                  <View key={cat} style={[styles.chip, { backgroundColor: meta.bg }]}>
                    <Ionicons name={meta.icon as any} size={13} color={meta.color} />
                    <Text style={[styles.chipText, { color: meta.color }]}>{meta.label}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* Account Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <View style={styles.settingsCard}>
            <SettingRow icon="person-outline" label="Full Name" value={user.name} />
            <View style={styles.divider} />
            <SettingRow icon="call-outline" label="Phone" value={user.phone} />
            <View style={styles.divider} />
            <SettingRow icon="mail-outline" label="Email" value={user.email} />
            {isRecycler && user.company && (
              <>
                <View style={styles.divider} />
                <SettingRow icon="business-outline" label="Company" value={user.company} />
              </>
            )}
          </View>
        </View>

        {/* Preferences */}
        {isRecycler && user.preference && user.preference.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Collection Preferences</Text>
            <View style={styles.settingsCard}>
              {user.preference.map((pref, i) => (
                <React.Fragment key={pref}>
                  {i > 0 && <View style={styles.divider} />}
                  <View style={styles.settingRow}>
                    <View style={styles.prefRank}>
                      <Text style={styles.prefRankText}>{i + 1}</Text>
                    </View>
                    <Text style={styles.settingLabel}>{pref}</Text>
                  </View>
                </React.Fragment>
              ))}
            </View>
          </View>
        )}

        {/* Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>
          <View style={styles.settingsCard}>
            <SettingRow icon="create-outline" label="Edit Profile" onPress={() => setEditModal(true)} />
            <View style={styles.divider} />
            <SettingRow icon="shield-checkmark-outline" label="Privacy & Security" onPress={() => {}} />
            <View style={styles.divider} />
            <SettingRow icon="notifications-outline" label="Notifications" onPress={() => {}} />
            <View style={styles.divider} />
            <SettingRow icon="help-circle-outline" label="Help & Support" onPress={() => {}} />
            <View style={styles.divider} />
            <SettingRow icon="information-circle-outline" label="About WMG" value="v1.0.0" onPress={() => {}} />
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.settingsCard}>
            <SettingRow icon="log-out-outline" label="Sign Out" onPress={handleLogout} danger />
          </View>
        </View>
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal visible={editModal} transparent animationType="slide" onRequestClose={() => setEditModal(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.modalOverlay}>
          <View style={styles.modal}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Edit Profile</Text>

            <Text style={styles.inputLabel}>Full Name</Text>
            <View style={styles.inputWrap}>
              <TextInput
                style={styles.input}
                value={editName}
                onChangeText={setEditName}
                placeholder="Your name"
                placeholderTextColor={Colors.text.tertiary}
              />
            </View>

            <Text style={styles.inputLabel}>Phone</Text>
            <View style={styles.inputWrap}>
              <TextInput
                style={styles.input}
                value={editPhone}
                onChangeText={setEditPhone}
                placeholder="Phone number"
                keyboardType="phone-pad"
                placeholderTextColor={Colors.text.tertiary}
              />
            </View>

            {isRecycler && (
              <>
                <Text style={styles.inputLabel}>Company Name</Text>
                <View style={styles.inputWrap}>
                  <TextInput
                    style={styles.input}
                    value={editCompany}
                    onChangeText={setEditCompany}
                    placeholder="Company name"
                    placeholderTextColor={Colors.text.tertiary}
                  />
                </View>
              </>
            )}

            <View style={styles.modalActions}>
              <Button title="Cancel" onPress={() => setEditModal(false)} variant="outline" size="md" style={{ flex: 1 }} />
              <Button
                title="Save Changes"
                onPress={() => updateMutation.mutate()}
                loading={updateMutation.isPending}
                variant="primary"
                size="md"
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { paddingBottom: 40 },
  hero: { padding: 24, paddingTop: 20, paddingBottom: 32, alignItems: 'center' },
  avatarWrap: { position: 'relative', marginBottom: 14 },
  avatar: {
    width: 88, height: 88, borderRadius: 28, borderWidth: 3, borderColor: 'rgba(255,255,255,0.4)',
    backgroundColor: Colors.border,
  },
  roleBadge: {
    position: 'absolute', bottom: -2, right: -2,
    width: 26, height: 26, borderRadius: 8, backgroundColor: Colors.secondary,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: Colors.primary,
  },
  heroName: { fontSize: 22, fontWeight: '800', color: '#fff', marginBottom: 4 },
  heroRole: { fontSize: 13, color: 'rgba(255,255,255,0.7)', marginBottom: 8 },
  heroMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  heroEmail: { fontSize: 12, color: 'rgba(255,255,255,0.6)' },
  statsGrid: {
    flexDirection: 'row', marginHorizontal: 20, marginTop: -20, borderRadius: 16, overflow: 'hidden',
    backgroundColor: Colors.surface,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 12, elevation: 6,
  },
  statCard: { flex: 1, padding: 16, alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: '800', color: Colors.text.primary },
  statLabel: { fontSize: 11, color: Colors.text.secondary, marginTop: 2, fontWeight: '500' },
  section: { marginHorizontal: 20, marginTop: 20 },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: Colors.text.tertiary, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 10 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20,
  },
  chipText: { fontSize: 12, fontWeight: '600' },
  settingsCard: {
    backgroundColor: Colors.surface, borderRadius: 16, overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  settingRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  settingIcon: {
    width: 36, height: 36, borderRadius: 10, backgroundColor: Colors.primarySurface,
    alignItems: 'center', justifyContent: 'center',
  },
  settingIconDanger: { backgroundColor: Colors.errorSurface },
  settingLabel: { flex: 1, fontSize: 14, fontWeight: '600', color: Colors.text.primary },
  settingLabelDanger: { color: Colors.error },
  settingValue: { fontSize: 13, color: Colors.text.secondary, maxWidth: 140, textAlign: 'right' },
  divider: { height: 1, backgroundColor: Colors.borderLight, marginLeft: 62 },
  prefRank: {
    width: 28, height: 28, borderRadius: 8, backgroundColor: Colors.primarySurface,
    alignItems: 'center', justifyContent: 'center',
  },
  prefRankText: { fontSize: 13, fontWeight: '800', color: Colors.primary },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' },
  modal: {
    backgroundColor: Colors.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28,
    padding: 24, paddingBottom: 40,
  },
  modalHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: Colors.border, alignSelf: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: Colors.text.primary, marginBottom: 20 },
  inputLabel: { fontSize: 13, fontWeight: '600', color: Colors.text.primary, marginBottom: 8 },
  inputWrap: {
    backgroundColor: Colors.background, borderWidth: 1.5, borderColor: Colors.border, borderRadius: 12,
    paddingHorizontal: 14, marginBottom: 16,
  },
  input: { fontSize: 15, color: Colors.text.primary, paddingVertical: 12 },
  modalActions: { flexDirection: 'row', gap: 12, marginTop: 4 },
});
