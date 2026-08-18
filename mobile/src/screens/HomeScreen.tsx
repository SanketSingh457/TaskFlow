import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AlarmClock,
  ArrowUpDown,
  CheckCheck,
  CircleAlert,
  LogOut,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
  Target,
  X,
} from 'lucide-react-native';
import { BrandMark } from '../components/BrandMark';
import { EmptyState } from '../components/EmptyState';
import { FilterChip } from '../components/FilterChip';
import { GradientPanel } from '../components/GradientPanel';
import { SortModal } from '../components/SortModal';
import { StatCard } from '../components/StatCard';
import { TaskCard } from '../components/TaskCard';
import type { RootStackParamList } from '../navigation/types';
import { logoutUser } from '../store/authSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  fetchStats,
  fetchTasks,
  removeTask,
  resetTasks,
  setFilters,
  toggleTask,
} from '../store/tasksSlice';
import { colors, priorityColors, radius, shadows, spacing } from '../theme';
import type { Priority, TaskSort, TaskStatusFilter } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

const statuses: TaskStatusFilter[] = ['all', 'pending', 'completed'];
const priorityOptions: (Priority | 'all')[] = [
  'all',
  'low',
  'medium',
  'high',
  'urgent',
];
const sortLabels: Record<TaskSort, string> = {
  smart: 'Smart focus',
  deadline: 'Deadline',
  scheduledAt: 'Scheduled',
  priority: 'Priority',
  createdAt: 'Created',
};
const ItemSeparator = () => <View style={styles.itemGap} />;

function getFocusMessage(pending: number, overdue: number): string {
  if (overdue > 0)
    return `${overdue} overdue ${
      overdue === 1 ? 'task needs' : 'tasks need'
    } a clear next move.`;
  if (pending === 0)
    return 'Your focus space is clear. Make room for what matters next.';
  if (pending === 1)
    return 'One focused move stands between you and a clear list.';
  return `${pending} active tasks, ordered by impact and urgency.`;
}

export function HomeScreen({ navigation }: Props): React.JSX.Element {
  const dispatch = useAppDispatch();
  const user = useAppSelector(state => state.auth.user);
  const { items, stats, filters, loading, error } = useAppSelector(
    state => state.tasks,
  );
  const [search, setSearch] = useState(filters.search ?? '');
  const [sortOpen, setSortOpen] = useState(false);

  const completionPercent = useMemo(() => {
    return stats.total ? Math.round((stats.completed / stats.total) * 100) : 0;
  }, [stats.completed, stats.total]);

  const refresh = useCallback(() => {
    dispatch(fetchTasks(filters));
    dispatch(fetchStats());
  }, [dispatch, filters]);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      const normalized = search.trim();
      if ((filters.search ?? '') !== normalized) {
        dispatch(setFilters({ search: normalized || undefined }));
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [dispatch, filters.search, search]);

  useEffect(() => {
    dispatch(fetchTasks(filters));
  }, [dispatch, filters]);

  const handleToggle = async (id: string) => {
    const result = await dispatch(toggleTask(id));
    if (toggleTask.fulfilled.match(result)) refresh();
  };

  const confirmDelete = (id: string, title: string) => {
    Alert.alert('Delete task?', `"${title}" will be permanently removed.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const result = await dispatch(removeTask(id));
          if (removeTask.fulfilled.match(result)) refresh();
        },
      },
    ]);
  };

  const confirmLogout = () => {
    Alert.alert(
      'Log out?',
      'Your tasks will remain safely stored in your account.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Log out',
          style: 'destructive',
          onPress: () => {
            dispatch(resetTasks());
            dispatch(logoutUser());
          },
        },
      ],
    );
  };

  const filtered =
    filters.status !== 'all' ||
    filters.priority !== 'all' ||
    Boolean(filters.category) ||
    Boolean(filters.search);

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <View style={styles.backgroundOrb} />
      <FlatList
        data={items}
        keyExtractor={task => task.id}
        contentContainerStyle={[styles.list, !items.length && styles.listEmpty]}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={refresh}
            tintColor={colors.primaryLight}
          />
        }
        ListHeaderComponent={
          <View>
            <View style={styles.topBar}>
              <View style={styles.brandRow}>
                <BrandMark size={38} />
                <View>
                  <Text style={styles.brand}>TaskFlow</Text>
                  <Text style={styles.brandCaption}>YOUR FOCUS OS</Text>
                </View>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Log out"
                style={({ pressed }) => [
                  styles.iconButton,
                  pressed && styles.pressed,
                ]}
                onPress={confirmLogout}
              >
                <LogOut color={colors.textMuted} size={19} />
              </Pressable>
            </View>

            <GradientPanel style={styles.hero}>
              <View style={styles.heroBadge}>
                <Sparkles color={colors.accentSoft} size={13} />
                <Text style={styles.heroBadgeText}>SMART FOCUS ACTIVE</Text>
              </View>
              <Text style={styles.hello}>
                HELLO, {user?.name.split(' ')[0]?.toUpperCase()}
              </Text>
              <Text style={styles.heading}>What matters now?</Text>
              <Text style={styles.focusMessage}>
                {getFocusMessage(stats.pending, stats.overdue)}
              </Text>

              <View style={styles.progressHeader}>
                <Text style={styles.progressLabel}>Momentum</Text>
                <Text style={styles.progressValue}>
                  {completionPercent}% complete
                </Text>
              </View>
              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${completionPercent}%` as `${number}%` },
                  ]}
                />
              </View>
            </GradientPanel>

            <View style={styles.stats}>
              <StatCard
                label="In focus"
                value={stats.pending}
                color={colors.primaryLight}
                icon={<Target color={colors.primaryLight} size={15} />}
              />
              <StatCard
                label="Completed"
                value={stats.completed}
                color={colors.accent}
                icon={<CheckCheck color={colors.accent} size={15} />}
              />
              <StatCard
                label="Overdue"
                value={stats.overdue}
                color={colors.danger}
                icon={<AlarmClock color={colors.danger} size={15} />}
              />
            </View>

            <View style={styles.controlLabelRow}>
              <Text style={styles.controlLabel}>FIND & REFINE</Text>
              <Text style={styles.resultCount}>{items.length} visible</Text>
            </View>
            <View style={styles.searchRow}>
              <View style={styles.searchBox}>
                <Search color={colors.textMuted} size={19} />
                <TextInput
                  value={search}
                  onChangeText={setSearch}
                  placeholder="Search tasks or tags"
                  placeholderTextColor={colors.textMuted}
                  selectionColor={colors.primaryLight}
                  style={styles.searchInput}
                />
                {search ? (
                  <Pressable
                    accessibilityLabel="Clear search"
                    onPress={() => setSearch('')}
                    hitSlop={8}
                  >
                    <X color={colors.textMuted} size={18} />
                  </Pressable>
                ) : null}
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Sort tasks"
                style={({ pressed }) => [
                  styles.sortButton,
                  pressed && styles.pressed,
                ]}
                onPress={() => setSortOpen(true)}
              >
                <ArrowUpDown color={colors.primaryLight} size={20} />
              </Pressable>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chips}
            >
              {statuses.map(status => (
                <FilterChip
                  key={status}
                  label={status}
                  selected={filters.status === status}
                  onPress={() => dispatch(setFilters({ status }))}
                />
              ))}
              <View style={styles.separator} />
              {priorityOptions.map(priority => (
                <FilterChip
                  key={priority}
                  label={priority === 'all' ? 'Any priority' : priority}
                  selected={filters.priority === priority}
                  color={
                    priority === 'all'
                      ? colors.primaryLight
                      : priorityColors[priority]
                  }
                  onPress={() => dispatch(setFilters({ priority }))}
                />
              ))}
            </ScrollView>

            {stats.categories.length ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.categoryChips}
              >
                <FilterChip
                  label="All categories"
                  selected={!filters.category}
                  onPress={() => dispatch(setFilters({ category: undefined }))}
                />
                {stats.categories.map(category => (
                  <FilterChip
                    key={category}
                    label={category}
                    selected={filters.category === category}
                    onPress={() => dispatch(setFilters({ category }))}
                  />
                ))}
              </ScrollView>
            ) : null}

            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>Your tasks</Text>
                <Text style={styles.sortLabel}>
                  {sortLabels[filters.sortBy]} order
                </Text>
              </View>
              <View style={styles.sectionIcon}>
                <SlidersHorizontal color={colors.textMuted} size={17} />
              </View>
            </View>
            {error ? (
              <Pressable onPress={refresh} style={styles.errorBox}>
                <CircleAlert color={colors.danger} size={17} />
                <Text style={styles.errorText}>{error} Tap to retry.</Text>
              </Pressable>
            ) : null}
          </View>
        }
        renderItem={({ item }) => (
          <TaskCard
            task={item}
            onToggle={() => handleToggle(item.id)}
            onEdit={() => navigation.navigate('TaskForm', { task: item })}
            onDelete={() => confirmDelete(item.id, item.title)}
          />
        )}
        ItemSeparatorComponent={ItemSeparator}
        ListEmptyComponent={
          loading ? null : (
            <EmptyState
              filtered={filtered}
              onAdd={() => navigation.navigate('TaskForm')}
            />
          )
        }
        ListFooterComponent={<View style={styles.footerSpace} />}
      />

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Add a new task"
        onPress={() => navigation.navigate('TaskForm')}
        style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
      >
        <Plus color={colors.white} size={21} strokeWidth={2.8} />
        <Text style={styles.fabText}>New task</Text>
      </Pressable>

      <SortModal
        visible={sortOpen}
        value={filters.sortBy}
        order={filters.order}
        onSelect={sortBy => dispatch(setFilters({ sortBy }))}
        onOrderChange={order => dispatch(setFilters({ order }))}
        onClose={() => setSortOpen(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  backgroundOrb: {
    position: 'absolute',
    width: 280,
    height: 280,
    top: -145,
    right: -100,
    borderRadius: 140,
    backgroundColor: 'rgba(128,102,255,0.1)',
  },
  list: { paddingHorizontal: spacing.lg },
  listEmpty: { flexGrow: 1 },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.md,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  brand: { color: colors.text, fontSize: 18, fontWeight: '900' },
  brandCaption: {
    color: colors.textMuted,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1.3,
    marginTop: 1,
  },
  iconButton: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressed: { opacity: 0.72, transform: [{ scale: 0.95 }] },
  hero: { marginTop: spacing.lg, padding: spacing.xl },
  heroBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(66,224,181,0.12)',
  },
  heroBadgeText: {
    color: colors.accentSoft,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.3,
  },
  hello: {
    color: colors.primaryLight,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.6,
    marginTop: spacing.lg,
  },
  heading: {
    color: colors.text,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '900',
    marginTop: 4,
  },
  focusMessage: {
    color: '#C4CDE3',
    fontSize: 13,
    lineHeight: 19,
    marginTop: spacing.sm,
    maxWidth: '88%',
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.xl,
  },
  progressLabel: { color: colors.textMuted, fontSize: 11, fontWeight: '700' },
  progressValue: { color: colors.accentSoft, fontSize: 11, fontWeight: '900' },
  progressTrack: {
    height: 7,
    marginTop: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.1)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
  },
  stats: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  controlLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.xl,
  },
  controlLabel: {
    color: colors.textSubtle,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.4,
  },
  resultCount: { color: colors.textMuted, fontSize: 10, fontWeight: '700' },
  searchRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  searchBox: {
    flex: 1,
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchInput: { flex: 1, color: colors.text, fontSize: 15 },
  sortButton: {
    width: 50,
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.primaryWash,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  chips: { gap: spacing.sm, paddingVertical: spacing.lg },
  categoryChips: { gap: spacing.sm, paddingBottom: spacing.lg },
  separator: { width: 1, backgroundColor: colors.border, marginHorizontal: 2 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  sectionTitle: { color: colors.text, fontSize: 20, fontWeight: '900' },
  sortLabel: { color: colors.textMuted, fontSize: 11, marginTop: 2 },
  sectionIcon: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 11,
    backgroundColor: colors.surface,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.dangerWash,
    padding: spacing.md,
    borderRadius: radius.sm,
    marginBottom: spacing.md,
  },
  errorText: { flex: 1, color: colors.danger, fontSize: 13 },
  itemGap: { height: spacing.md },
  footerSpace: { height: 108 },
  fab: {
    position: 'absolute',
    right: spacing.xl,
    bottom: spacing.xl,
    minWidth: 124,
    height: 58,
    borderRadius: radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.primary,
    ...shadows.glow,
  },
  fabText: { color: colors.white, fontSize: 14, fontWeight: '900' },
  fabPressed: { transform: [{ scale: 0.94 }] },
});
