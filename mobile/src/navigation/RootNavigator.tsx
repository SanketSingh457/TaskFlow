import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthScreen } from '../screens/AuthScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { TaskFormScreen } from '../screens/TaskFormScreen';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { restoreSession } from '../store/authSlice';
import { colors, spacing } from '../theme';
import { BrandMark } from '../components/BrandMark';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator(): React.JSX.Element {
  const dispatch = useAppDispatch();
  const { token, initialized } = useAppSelector(state => state.auth);

  useEffect(() => {
    dispatch(restoreSession());
  }, [dispatch]);

  if (!initialized) {
    return (
      <View style={styles.splash}>
        <View style={styles.orbitOuter}>
          <View style={styles.orbitDot} />
          <View style={styles.orbitInner}>
            <BrandMark size={76} />
          </View>
        </View>
        <Text style={styles.brand}>TaskFlow</Text>
        <Text style={styles.tagline}>Plan with purpose.</Text>
        <View style={styles.loaderRow}>
          <ActivityIndicator color={colors.accent} size="small" />
          <Text style={styles.loaderText}>RESTORING YOUR FLOW</Text>
        </View>
      </View>
    );
  }

  if (!token) return <AuthScreen />;

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="TaskForm"
        component={TaskFormScreen}
        options={({ route }) => ({
          title: route.params?.task ? 'Edit task' : 'New task',
          presentation: 'modal',
        })}
      />
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orbitOuter: {
    width: 126,
    height: 126,
    borderRadius: 63,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orbitInner: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryWash,
  },
  orbitDot: {
    position: 'absolute',
    width: 9,
    height: 9,
    borderRadius: 5,
    top: 10,
    right: 27,
    backgroundColor: colors.accent,
  },
  brand: {
    color: colors.text,
    fontSize: 30,
    fontWeight: '900',
    marginTop: spacing.lg,
  },
  tagline: { color: colors.textMuted, marginTop: spacing.xs },
  loaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xxxl,
  },
  loaderText: {
    color: colors.textSubtle,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
});
