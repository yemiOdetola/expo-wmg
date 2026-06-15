import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { authService } from '../../services/auth.service';
import { useAuthStore } from '../../store/auth';
import { UserRole, WasteCategory } from '../../types';
import { CATEGORIES, CATEGORY_LIST, RECYCLER_PREFERENCES } from '../../constants/categories';

type Step = 1 | 2 | 3;

export default function RegisterScreen() {
  const [step, setStep] = useState<Step>(1);
  const [role, setRole] = useState<UserRole>('user');

  // Step 2 fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Step 3 (recycler) fields
  const [company, setCompany] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<WasteCategory[]>([]);
  const [selectedPreferences, setSelectedPreferences] = useState<string[]>([]);
  const [threshold, setThreshold] = useState('');
  const [distance, setDistance] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const { login } = useAuthStore();

  const validateStep2 = () => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = 'Full name is required';
    if (!email.trim()) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Enter a valid email';
    if (!phone.trim()) e.phone = 'Phone number is required';
    if (!password) e.password = 'Password is required';
    else if (password.length < 8) e.password = 'Password must be at least 8 characters';
    if (password !== confirmPassword) e.confirmPassword = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const toggleCategory = (cat: WasteCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : prev.length < 4 ? [...prev, cat] : prev
    );
  };

  const togglePreference = (pref: string) => {
    setSelectedPreferences((prev) =>
      prev.includes(pref) ? prev.filter((p) => p !== pref) : prev.length < 3 ? [...prev, pref] : prev
    );
  };

  const handleNext = () => {
    if (step === 1) { setStep(2); return; }
    if (step === 2) {
      if (!validateStep2()) return;
      if (role === 'recycler') { setStep(3); return; }
      handleSubmit();
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const payload = {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        password,
        role,
        ...(role === 'recycler' && {
          company: company.trim(),
          category: selectedCategories,
          preference: selectedPreferences,
          threshold: threshold ? Number(threshold) : undefined,
          distance: distance ? Number(distance) : undefined,
        }),
      };
      const { user, token } = await authService.register(payload);
      await login(user, token);
      router.replace('/(app)');
    } catch (err: any) {
      Alert.alert('Registration Failed', err.message || 'Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <TouchableOpacity style={styles.back} onPress={() => (step > 1 ? setStep((step - 1) as Step) : router.back())}>
          <Ionicons name="arrow-back" size={24} color={Colors.text.primary} />
        </TouchableOpacity>

        {/* Progress */}
        <View style={styles.progress}>
          {[1, 2, ...(role === 'recycler' ? [3] : [])].map((s) => (
            <View
              key={s}
              style={[styles.progressDot, step >= s && styles.progressDotActive, step === s && styles.progressDotCurrent]}
            />
          ))}
        </View>

        {/* Step 1: Role Selection */}
        {step === 1 && (
          <View>
            <Text style={styles.title}>Join WMG</Text>
            <Text style={styles.subtitle}>How will you use the platform?</Text>
            <View style={styles.roleCards}>
              <TouchableOpacity
                style={[styles.roleCard, role === 'user' && styles.roleCardActive]}
                onPress={() => setRole('user')}
                activeOpacity={0.8}
              >
                <View style={[styles.roleIconWrap, { backgroundColor: role === 'user' ? Colors.primarySurface : Colors.borderLight }]}>
                  <Ionicons name="home-outline" size={32} color={role === 'user' ? Colors.primary : Colors.text.tertiary} />
                </View>
                <Text style={[styles.roleTitle, role === 'user' && styles.roleTitleActive]}>Household</Text>
                <Text style={styles.roleDesc}>I have waste to recycle and want to earn credits</Text>
                {role === 'user' && (
                  <View style={styles.roleCheck}>
                    <Ionicons name="checkmark-circle" size={20} color={Colors.primary} />
                  </View>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.roleCard, role === 'recycler' && styles.roleCardActive]}
                onPress={() => setRole('recycler')}
                activeOpacity={0.8}
              >
                <View style={[styles.roleIconWrap, { backgroundColor: role === 'recycler' ? Colors.secondarySurface : Colors.borderLight }]}>
                  <Ionicons name="business-outline" size={32} color={role === 'recycler' ? Colors.secondary : Colors.text.tertiary} />
                </View>
                <Text style={[styles.roleTitle, role === 'recycler' && { color: Colors.secondary }]}>Recycler</Text>
                <Text style={styles.roleDesc}>I'm a recycling company looking to collect materials</Text>
                {role === 'recycler' && (
                  <View style={styles.roleCheck}>
                    <Ionicons name="checkmark-circle" size={20} color={Colors.secondary} />
                  </View>
                )}
              </TouchableOpacity>
            </View>
            <Button title="Continue" onPress={handleNext} variant="primary" size="lg" />
          </View>
        )}

        {/* Step 2: Personal Info */}
        {step === 2 && (
          <View>
            <Text style={styles.title}>Your Details</Text>
            <Text style={styles.subtitle}>Tell us about yourself</Text>
            <Input label="Full Name" placeholder="Chidi Okeke" value={name} onChangeText={setName}
              leftIcon="person-outline" error={errors.name} required />
            <Input label="Email Address" placeholder="you@example.com" value={email} onChangeText={setEmail}
              keyboardType="email-address" autoCapitalize="none" leftIcon="mail-outline" error={errors.email} required />
            <Input label="Phone Number" placeholder="+234 801 234 5678" value={phone} onChangeText={setPhone}
              keyboardType="phone-pad" leftIcon="call-outline" error={errors.phone} required />
            <Input label="Password" placeholder="Min. 8 characters" value={password} onChangeText={setPassword}
              secureTextEntry leftIcon="lock-closed-outline" error={errors.password} required />
            <Input label="Confirm Password" placeholder="Repeat your password" value={confirmPassword}
              onChangeText={setConfirmPassword} secureTextEntry leftIcon="lock-closed-outline" error={errors.confirmPassword} required />
            <Button
              title={role === 'recycler' ? 'Next: Company Info' : 'Create Account'}
              onPress={handleNext}
              loading={loading}
              variant="primary"
              size="lg"
            />
          </View>
        )}

        {/* Step 3: Recycler Details */}
        {step === 3 && role === 'recycler' && (
          <View>
            <Text style={styles.title}>Company Details</Text>
            <Text style={styles.subtitle}>Help us match you with the right listings</Text>
            <Input label="Company Name" placeholder="EcoRecycle Lagos Ltd" value={company} onChangeText={setCompany}
              leftIcon="business-outline" />

            <Text style={styles.sectionLabel}>Accepted Waste Categories (select up to 4)</Text>
            <View style={styles.chipGrid}>
              {CATEGORY_LIST.map((cat) => {
                const meta = CATEGORIES[cat];
                const active = selectedCategories.includes(cat);
                return (
                  <TouchableOpacity
                    key={cat}
                    style={[styles.chip, active && { backgroundColor: meta.bg, borderColor: meta.color }]}
                    onPress={() => toggleCategory(cat)}
                  >
                    <Ionicons name={meta.icon as any} size={13} color={active ? meta.color : Colors.text.tertiary} />
                    <Text style={[styles.chipText, active && { color: meta.color }]}>{meta.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.sectionLabel}>Collection Preferences (up to 3)</Text>
            <View style={styles.chipGrid}>
              {RECYCLER_PREFERENCES.map((pref) => {
                const active = selectedPreferences.includes(pref);
                return (
                  <TouchableOpacity
                    key={pref}
                    style={[styles.chip, active && { backgroundColor: Colors.primarySurface, borderColor: Colors.primary }]}
                    onPress={() => togglePreference(pref)}
                  >
                    <Text style={[styles.chipText, active && { color: Colors.primary }]}>{pref}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.row}>
              <Input label="Min. Threshold (kg)" placeholder="100" value={threshold} onChangeText={setThreshold}
                keyboardType="numeric" leftIcon="scale-outline" containerStyle={{ flex: 1 }} />
              <View style={styles.rowSpacer} />
              <Input label="Coverage (km)" placeholder="10" value={distance} onChangeText={setDistance}
                keyboardType="numeric" leftIcon="location-outline" containerStyle={{ flex: 1 }} />
            </View>

            <Button title="Create Account" onPress={handleSubmit} loading={loading} variant="secondary" size="lg" />
          </View>
        )}

        <View style={styles.loginRow}>
          <Text style={styles.loginText}>Already have an account? </Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
            <Text style={styles.loginLink}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  container: { flexGrow: 1, padding: 24, paddingTop: 60 },
  back: {
    width: 44, height: 44, borderRadius: 12, backgroundColor: Colors.surface,
    alignItems: 'center', justifyContent: 'center', marginBottom: 20,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
  },
  progress: { flexDirection: 'row', gap: 8, marginBottom: 28 },
  progressDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.border },
  progressDotActive: { backgroundColor: Colors.primary + '60' },
  progressDotCurrent: { width: 24, backgroundColor: Colors.primary },
  title: { fontSize: 28, fontWeight: '800', color: Colors.text.primary, marginBottom: 6 },
  subtitle: { fontSize: 15, color: Colors.text.secondary, marginBottom: 28 },
  roleCards: { gap: 14, marginBottom: 24 },
  roleCard: {
    padding: 20, borderRadius: 16, borderWidth: 2, borderColor: Colors.border,
    backgroundColor: Colors.surface, position: 'relative',
  },
  roleCardActive: { borderColor: Colors.primary, backgroundColor: '#FAFBFF' },
  roleIconWrap: {
    width: 60, height: 60, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  roleTitle: { fontSize: 17, fontWeight: '700', color: Colors.text.primary, marginBottom: 4 },
  roleTitleActive: { color: Colors.primary },
  roleDesc: { fontSize: 13, color: Colors.text.secondary, lineHeight: 18 },
  roleCheck: { position: 'absolute', top: 16, right: 16 },
  sectionLabel: { fontSize: 14, fontWeight: '600', color: Colors.text.primary, marginBottom: 10, marginTop: 4 },
  chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20,
    borderWidth: 1.5, borderColor: Colors.border, backgroundColor: Colors.surface,
  },
  chipText: { fontSize: 13, color: Colors.text.secondary, fontWeight: '500' },
  row: { flexDirection: 'row' },
  rowSpacer: { width: 12 },
  loginRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 24 },
  loginText: { fontSize: 14, color: Colors.text.secondary },
  loginLink: { fontSize: 14, fontWeight: '700', color: Colors.primary },
});
