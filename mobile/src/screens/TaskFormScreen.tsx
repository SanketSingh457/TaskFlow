import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CalendarRange, Check, FileText, Tags, X } from 'lucide-react-native';
import { AppButton } from '../components/AppButton';
import { AppInput } from '../components/AppInput';
import { DateTimeField } from '../components/DateTimeField';
import { FilterChip } from '../components/FilterChip';
import { FormSection } from '../components/FormSection';
import { GradientPanel } from '../components/GradientPanel';
import { priorities } from '../config/constants';
import type { RootStackParamList } from '../navigation/types';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { addTask, editTask } from '../store/tasksSlice';
import { colors, priorityColors, radius, spacing } from '../theme';
import type { Priority, TaskPayload } from '../types';
import {
  normalizeTags,
  validateTaskDraft,
  type FieldErrors,
} from '../utils/validation';

type Props = NativeStackScreenProps<RootStackParamList, 'TaskForm'>;
type PickerState = {
  field: 'scheduledAt' | 'deadline';
  mode: 'date' | 'time';
} | null;

export function TaskFormScreen({
  navigation,
  route,
}: Props): React.JSX.Element {
  const task = route.params?.task;
  const dispatch = useAppDispatch();
  const { mutating, error: serverError } = useAppSelector(state => state.tasks);
  const initialScheduled = task ? new Date(task.scheduledAt) : new Date();
  const initialDeadline = task
    ? new Date(task.deadline)
    : new Date(Date.now() + 24 * 60 * 60 * 1000);

  const [title, setTitle] = useState(task?.title ?? '');
  const [description, setDescription] = useState(task?.description ?? '');
  const [scheduledAt, setScheduledAt] = useState(initialScheduled);
  const [deadline, setDeadline] = useState(initialDeadline);
  const [priority, setPriority] = useState<Priority>(
    task?.priority ?? 'medium',
  );
  const [category, setCategory] = useState(task?.category ?? 'General');
  const [tags, setTags] = useState(task?.tags.join(', ') ?? '');
  const [picker, setPicker] = useState<PickerState>(null);
  const [errors, setErrors] = useState<FieldErrors>({});

  const updateDateTime = (event: DateTimePickerEvent, selected?: Date) => {
    if (!picker) return;
    if (Platform.OS === 'android') setPicker(null);
    if (event.type === 'dismissed' || !selected) return;

    const current = picker.field === 'scheduledAt' ? scheduledAt : deadline;
    const next = new Date(current);
    if (picker.mode === 'date') {
      next.setFullYear(
        selected.getFullYear(),
        selected.getMonth(),
        selected.getDate(),
      );
    } else {
      next.setHours(selected.getHours(), selected.getMinutes(), 0, 0);
    }

    if (picker.field === 'scheduledAt') setScheduledAt(next);
    else setDeadline(next);
  };

  const submit = async () => {
    const nextErrors = validateTaskDraft({
      title,
      description,
      scheduledAt,
      deadline,
      priority,
      category,
      tags,
    });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const payload: TaskPayload = {
      title: title.trim(),
      description: description.trim(),
      scheduledAt: scheduledAt.toISOString(),
      deadline: deadline.toISOString(),
      priority,
      category: category.trim(),
      tags: normalizeTags(tags),
    };
    const result = task
      ? await dispatch(editTask({ id: task.id, payload }))
      : await dispatch(addTask(payload));

    if (addTask.fulfilled.match(result) || editTask.fulfilled.match(result)) {
      navigation.goBack();
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <GradientPanel style={styles.intro}>
          <View style={styles.stepRow}>
            {['DETAILS', 'TIMING', 'ORGANIZE'].map((step, index) => (
              <React.Fragment key={step}>
                <View style={styles.step}>
                  <View
                    style={[
                      styles.stepNumber,
                      index === 0 && styles.stepNumberActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.stepNumberText,
                        index === 0 && styles.stepNumberTextActive,
                      ]}
                    >
                      {index + 1}
                    </Text>
                  </View>
                  <Text style={styles.stepText}>{step}</Text>
                </View>
                {index < 2 ? <View style={styles.stepLine} /> : null}
              </React.Fragment>
            ))}
          </View>
          <Text style={styles.eyebrow}>
            {task ? 'REFINE THE PLAN' : 'CAPTURE THE NEXT MOVE'}
          </Text>
          <Text style={styles.heading}>
            {task ? 'Update the details.' : 'Turn intention into action.'}
          </Text>
          <Text style={styles.introDetail}>
            Clear inputs make a task easier to start—and easier to finish.
          </Text>
        </GradientPanel>

        <FormSection
          icon={<FileText color={colors.primaryLight} size={20} />}
          title="Task details"
          detail="Define the outcome and the context that makes it actionable."
        >
          <AppInput
            label="Task title *"
            placeholder="What needs to happen?"
            value={title}
            onChangeText={setTitle}
            maxLength={110}
            error={errors.title}
          />
          <AppInput
            label="Description"
            placeholder="Add context, notes, or a clear definition of done..."
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            style={styles.descriptionInput}
            error={errors.description}
          />
        </FormSection>

        <FormSection
          icon={<CalendarRange color={colors.accent} size={20} />}
          title="Timing"
          detail="Schedule the start, then set the real finish line."
        >
          <DateTimeField
            label="Scheduled date and time *"
            value={scheduledAt}
            onSelectDate={() =>
              setPicker({ field: 'scheduledAt', mode: 'date' })
            }
            onSelectTime={() =>
              setPicker({ field: 'scheduledAt', mode: 'time' })
            }
            error={errors.scheduledAt}
          />
          <DateTimeField
            label="Deadline *"
            value={deadline}
            onSelectDate={() => setPicker({ field: 'deadline', mode: 'date' })}
            onSelectTime={() => setPicker({ field: 'deadline', mode: 'time' })}
            error={errors.deadline}
          />
        </FormSection>

        <FormSection
          icon={<Tags color={colors.warning} size={20} />}
          title="Organize & prioritize"
          detail="These signals power TaskFlow's smart focus order."
        >
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Priority *</Text>
            <View style={styles.priorityRow}>
              {priorities.map(item => (
                <FilterChip
                  key={item}
                  label={item}
                  selected={priority === item}
                  color={priorityColors[item]}
                  onPress={() => setPriority(item)}
                />
              ))}
            </View>
          </View>
          <AppInput
            label="Category *"
            placeholder="Work, Study, Personal..."
            value={category}
            onChangeText={setCategory}
            maxLength={40}
            error={errors.category}
          />
          <AppInput
            label="Tags"
            placeholder="design, research, quick-win"
            value={tags}
            onChangeText={setTags}
            autoCapitalize="none"
            error={errors.tags}
          />
          <Text style={styles.hint}>
            Separate tags with commas. Up to 8 tags.
          </Text>
        </FormSection>

        {serverError ? (
          <Text style={styles.serverError}>{serverError}</Text>
        ) : null}

        <View style={styles.actions}>
          <AppButton
            label="Cancel"
            variant="secondary"
            icon={<X color={colors.primaryLight} size={18} />}
            onPress={() => navigation.goBack()}
            style={styles.action}
          />
          <AppButton
            label={task ? 'Save changes' : 'Create task'}
            loading={mutating}
            icon={<Check color={colors.white} size={18} />}
            onPress={submit}
            style={styles.action}
          />
        </View>
      </ScrollView>

      {picker ? (
        <DateTimePicker
          value={picker.field === 'scheduledAt' ? scheduledAt : deadline}
          mode={picker.mode}
          display="default"
          minimumDate={
            picker.mode === 'date' && picker.field === 'deadline'
              ? scheduledAt
              : undefined
          }
          onChange={updateDateTime}
        />
      ) : null}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: 48 },
  intro: { padding: spacing.xl },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  step: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  stepNumber: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 7,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  stepNumberActive: { backgroundColor: colors.accent },
  stepNumberText: { color: colors.textMuted, fontSize: 10, fontWeight: '900' },
  stepNumberTextActive: { color: colors.background },
  stepText: {
    color: colors.textMuted,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  stepLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.12)',
    marginHorizontal: 7,
  },
  eyebrow: {
    color: colors.accentSoft,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  heading: {
    color: colors.text,
    fontSize: 25,
    lineHeight: 31,
    fontWeight: '900',
    marginTop: spacing.sm,
  },
  introDetail: {
    color: '#C4CDE3',
    fontSize: 12,
    lineHeight: 18,
    marginTop: spacing.sm,
    maxWidth: '88%',
  },
  descriptionInput: { minHeight: 96 },
  fieldGroup: { gap: spacing.sm },
  label: { color: colors.textMuted, fontSize: 13, fontWeight: '700' },
  priorityRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  hint: { color: colors.textSubtle, fontSize: 11, marginTop: -spacing.md },
  serverError: {
    color: colors.danger,
    backgroundColor: colors.dangerWash,
    padding: spacing.md,
    borderRadius: radius.sm,
  },
  actions: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.sm },
  action: { flex: 1 },
});
