import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { CheckCircle2, Info, Server, X } from 'lucide-react-native';
import { colors, radius, shadows, spacing } from '../theme';
import { checkServer, getErrorMessage } from '../services/api';
import { getApiUrl, saveApiUrl } from '../services/storage';
import { AppButton } from './AppButton';
import { AppInput } from './AppInput';

interface Props {
  visible: boolean;
  onClose: () => void;
}

export function ConnectionModal({
  visible,
  onClose,
}: Props): React.JSX.Element {
  const [url, setUrl] = useState('');
  const [testing, setTesting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (visible) getApiUrl().then(setUrl);
  }, [visible]);

  const test = async () => {
    setTesting(true);
    setMessage(null);
    setConnected(false);
    try {
      const ok = await checkServer(url);
      setConnected(ok);
      setMessage(
        ok
          ? 'Connected successfully.'
          : 'The server returned an unexpected response.',
      );
    } catch (error) {
      setMessage(getErrorMessage(error));
    } finally {
      setTesting(false);
    }
  };

  const save = async () => {
    if (!/^https?:\/\//i.test(url.trim())) {
      setMessage('Enter a complete address beginning with http:// or https://');
      return;
    }
    await saveApiUrl(url);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <View style={styles.serverIcon}>
                <Server color={colors.primaryLight} size={21} />
              </View>
              <View>
                <Text style={styles.eyebrow}>DEVELOPER SETTINGS</Text>
                <Text style={styles.title}>API connection</Text>
              </View>
            </View>
            <Pressable
              accessibilityLabel="Close server settings"
              onPress={onClose}
              hitSlop={10}
            >
              <X color={colors.textMuted} size={22} />
            </Pressable>
          </View>
          <View style={styles.tip}>
            <Info color={colors.info} size={17} />
            <Text style={styles.body}>
              Emulator: use 10.0.2.2. USB with adb reverse: use 127.0.0.1.
              Remote servers must use HTTPS. Keep the /api suffix.
            </Text>
          </View>
          <AppInput
            label="Server address"
            value={url}
            onChangeText={value => {
              setUrl(value);
              setConnected(false);
              setMessage(null);
            }}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
          />
          {message ? (
            <View style={[styles.status, connected && styles.statusConnected]}>
              {testing ? (
                <ActivityIndicator size="small" color={colors.primaryLight} />
              ) : null}
              {!testing && connected ? (
                <CheckCircle2 color={colors.accent} size={16} />
              ) : null}
              <Text style={[styles.message, connected && styles.success]}>
                {message}
              </Text>
            </View>
          ) : null}
          <View style={styles.buttons}>
            <AppButton
              label="Test"
              variant="secondary"
              loading={testing}
              onPress={test}
              style={styles.button}
            />
            <AppButton label="Save" onPress={save} style={styles.button} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  modal: {
    backgroundColor: colors.surfaceRaised,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    gap: spacing.lg,
    ...shadows.card,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  serverIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryWash,
  },
  eyebrow: {
    color: colors.primaryLight,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.15,
  },
  title: { color: colors.text, fontSize: 20, fontWeight: '800' },
  tip: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: 'rgba(101, 196, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(101, 196, 255, 0.17)',
  },
  body: { flex: 1, color: colors.textMuted, lineHeight: 20, fontSize: 13 },
  status: {
    minHeight: 38,
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radius.sm,
    backgroundColor: colors.dangerWash,
  },
  statusConnected: { backgroundColor: colors.accentWash },
  message: { flex: 1, color: colors.danger, fontSize: 13 },
  success: { color: colors.accent },
  buttons: { flexDirection: 'row', gap: spacing.md },
  button: { flex: 1 },
});
