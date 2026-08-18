import React, { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Server,
  ShieldCheck,
  Sparkles,
} from 'lucide-react-native';
import { AppButton } from '../components/AppButton';
import { AppInput } from '../components/AppInput';
import { BrandMark } from '../components/BrandMark';
import { ConnectionModal } from '../components/ConnectionModal';
import { GradientPanel } from '../components/GradientPanel';
import { clearAuthError, loginUser, registerUser } from '../store/authSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { colors, radius, shadows, spacing } from '../theme';
import { validateAuthDraft, type FieldErrors } from '../utils/validation';

const focusOrbit = require('../assets/focus-orbit.png');

export function AuthScreen(): React.JSX.Element {
  const dispatch = useAppDispatch();
  const { status, error } = useAppSelector(state => state.auth);
  const [registerMode, setRegisterMode] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [connectionOpen, setConnectionOpen] = useState(false);
  const [validation, setValidation] = useState<FieldErrors>({});

  const switchMode = (nextRegisterMode: boolean) => {
    setRegisterMode(nextRegisterMode);
    setValidation({});
    dispatch(clearAuthError());
  };

  const submit = () => {
    const nextErrors = validateAuthDraft({
      registerMode,
      name,
      email,
      password,
      confirmPassword,
    });
    setValidation(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const credentials = { email: email.trim(), password };
    if (registerMode) {
      dispatch(registerUser({ ...credentials, name: name.trim() }));
    } else {
      dispatch(loginUser(credentials));
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.orbOne} />
      <View style={styles.orbTwo} />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.brandRow}>
          <View style={styles.brandIdentity}>
            <BrandMark size={48} />
            <View>
              <Text style={styles.brand}>TaskFlow</Text>
              <Text style={styles.brandCaption}>Plan with purpose</Text>
            </View>
          </View>
          <View style={styles.secureBadge}>
            <ShieldCheck color={colors.accent} size={14} />
            <Text style={styles.secureText}>SECURE</Text>
          </View>
        </View>

        <GradientPanel
          style={[styles.hero, registerMode && styles.heroCompact]}
        >
          <View style={styles.heroCopy}>
            <View style={styles.eyebrowRow}>
              <Sparkles color={colors.accentSoft} size={14} />
              <Text style={styles.eyebrow}>MAKE TIME COUNT</Text>
            </View>
            <Text
              style={[styles.heading, registerMode && styles.headingCompact]}
            >
              {registerMode ? 'Build your flow.' : 'Welcome back.'}
            </Text>
            <Text
              numberOfLines={registerMode ? 2 : 3}
              style={styles.subheading}
            >
              {registerMode
                ? 'Create an account and turn busy days into focused progress.'
                : 'See what deserves your attention and move the right work forward.'}
            </Text>
          </View>
          <Image
            source={focusOrbit}
            resizeMode="contain"
            style={[styles.heroImage, registerMode && styles.heroImageCompact]}
          />
        </GradientPanel>

        <View style={styles.segment} accessibilityRole="tablist">
          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: !registerMode }}
            onPress={() => switchMode(false)}
            style={[
              styles.segmentButton,
              !registerMode && styles.segmentSelected,
            ]}
          >
            <Text
              style={[
                styles.segmentText,
                !registerMode && styles.segmentTextSelected,
              ]}
            >
              Log in
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: registerMode }}
            onPress={() => switchMode(true)}
            style={[
              styles.segmentButton,
              registerMode && styles.segmentSelected,
            ]}
          >
            <Text
              style={[
                styles.segmentText,
                registerMode && styles.segmentTextSelected,
              ]}
            >
              Register
            </Text>
          </Pressable>
        </View>

        <View style={styles.formCard}>
          <View style={styles.formHeadingRow}>
            <View>
              <Text style={styles.formTitle}>
                {registerMode
                  ? 'Create your workspace'
                  : 'Access your workspace'}
              </Text>
              <Text style={styles.formDetail}>
                Your tasks stay private to your account.
              </Text>
            </View>
            <View style={styles.formAccent} />
          </View>

          <View style={styles.form}>
            {registerMode ? (
              <AppInput
                label="Your name"
                placeholder="e.g. Shashank"
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
                error={validation.name}
              />
            ) : null}
            <AppInput
              label="Email"
              placeholder="you@example.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              error={validation.email}
            />
            <AppInput
              label="Password"
              placeholder="At least 8 characters"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoComplete={registerMode ? 'new-password' : 'current-password'}
              error={validation.password}
              right={
                <Pressable
                  accessibilityLabel={
                    showPassword ? 'Hide password' : 'Show password'
                  }
                  onPress={() => setShowPassword(value => !value)}
                  hitSlop={10}
                >
                  {showPassword ? (
                    <EyeOff color={colors.textMuted} size={20} />
                  ) : (
                    <Eye color={colors.textMuted} size={20} />
                  )}
                </Pressable>
              }
            />
            {registerMode ? (
              <AppInput
                label="Confirm password"
                placeholder="Repeat password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                error={validation.confirmPassword}
              />
            ) : null}
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <AppButton
              label={registerMode ? 'Create account' : 'Log in'}
              loading={status === 'loading'}
              icon={<ArrowRight color={colors.white} size={18} />}
              onPress={submit}
            />
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Server connection"
          style={({ pressed }) => [
            styles.serverButton,
            pressed && styles.serverPressed,
          ]}
          onPress={() => setConnectionOpen(true)}
        >
          <Server color={colors.textMuted} size={16} />
          <Text style={styles.serverText}>Server connection</Text>
          <View style={styles.connectionDot} />
        </Pressable>
      </ScrollView>
      <ConnectionModal
        visible={connectionOpen}
        onClose={() => setConnectionOpen(false)}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: {
    flexGrow: 1,
    padding: spacing.xl,
    paddingTop: 42,
    paddingBottom: 48,
  },
  orbOne: {
    position: 'absolute',
    width: 290,
    height: 290,
    borderRadius: 145,
    backgroundColor: 'rgba(128,102,255,0.12)',
    top: -125,
    right: -100,
  },
  orbTwo: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: 'rgba(66,224,181,0.07)',
    bottom: -70,
    left: -80,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  brand: {
    color: colors.text,
    fontSize: 23,
    fontWeight: '900',
    letterSpacing: -0.4,
  },
  brandCaption: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '600',
    marginTop: 1,
  },
  secureBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.accentWash,
    borderWidth: 1,
    borderColor: 'rgba(66,224,181,0.26)',
  },
  secureText: {
    color: colors.accent,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },
  hero: {
    height: 204,
    marginTop: spacing.xl,
    padding: spacing.xl,
    justifyContent: 'center',
  },
  heroCompact: { height: 170 },
  heroCopy: { width: '63%', zIndex: 2 },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  eyebrow: {
    color: colors.accentSoft,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.6,
  },
  heading: {
    color: colors.text,
    fontSize: 31,
    lineHeight: 36,
    fontWeight: '900',
    marginTop: spacing.sm,
  },
  headingCompact: { fontSize: 27, lineHeight: 32 },
  subheading: {
    color: '#C6CEE4',
    fontSize: 13,
    lineHeight: 19,
    marginTop: spacing.sm,
  },
  heroImage: {
    position: 'absolute',
    width: 205,
    height: 205,
    right: -33,
    bottom: -12,
    opacity: 0.9,
  },
  heroImageCompact: {
    width: 175,
    height: 175,
    right: -24,
    bottom: -12,
    opacity: 0.78,
  },
  segment: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 4,
    marginTop: spacing.xl,
  },
  segmentButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 11,
    borderRadius: 11,
  },
  segmentSelected: { backgroundColor: colors.surfaceRaised },
  segmentText: { color: colors.textMuted, fontWeight: '700' },
  segmentTextSelected: { color: colors.text },
  formCard: {
    marginTop: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  formHeadingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  formTitle: { color: colors.text, fontSize: 16, fontWeight: '800' },
  formDetail: { color: colors.textMuted, fontSize: 11, marginTop: 3 },
  formAccent: {
    width: 28,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.primary,
  },
  form: { gap: spacing.lg, marginTop: spacing.xl },
  error: {
    color: colors.danger,
    backgroundColor: colors.dangerWash,
    padding: 12,
    borderRadius: radius.sm,
  },
  serverButton: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.lg,
    marginTop: spacing.sm,
  },
  serverPressed: { opacity: 0.7 },
  serverText: { color: colors.textMuted, fontSize: 13, fontWeight: '700' },
  connectionDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.accent,
  },
});
