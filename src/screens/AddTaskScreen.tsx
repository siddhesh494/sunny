import DateTimePicker from '@react-native-community/datetimepicker';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Chip } from '../components/Chip';
import { DatePickerModal } from '../components/DatePickerModal';
import { formatLongDate, formatTime, parseISODate, timeToDate, toISODate, toTimeValue, todayISO } from '../dates';
import { emptyRecurrence } from '../taskLogic';
import { useTasks } from '../TaskContext';
import { colors, radius, TIME_BLOCKS, TimeBlockId } from '../theme';
import { RecurrenceType, Task } from '../types';

type AddTaskScreenProps = {
  visible: boolean;
  editing: Task | null;
  onClose: () => void;
};

const REPEAT_OPTIONS: { id: RecurrenceType; label: string }[] = [
  { id: 'none', label: 'Once' },
  { id: 'daily', label: 'Every day' },
  { id: 'weekdays', label: 'Weekdays' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly' },
];

const WEEKDAY_CHOICES = [
  { id: 1, label: 'Mon' },
  { id: 2, label: 'Tue' },
  { id: 3, label: 'Wed' },
  { id: 4, label: 'Thu' },
  { id: 5, label: 'Fri' },
  { id: 6, label: 'Sat' },
  { id: 0, label: 'Sun' },
];

export function AddTaskScreen({ visible, editing, onClose }: AddTaskScreenProps) {
  const { selectedDate } = useTasks();

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      {visible ? (
        <AddTaskForm
          key={editing?.id ?? `new-${selectedDate}`}
          editing={editing}
          defaultDate={selectedDate || todayISO()}
          onClose={onClose}
        />
      ) : null}
    </Modal>
  );
}

function AddTaskForm({
  editing,
  defaultDate,
  onClose,
}: {
  editing: Task | null;
  defaultDate: string;
  onClose: () => void;
}) {
  const { addTask, updateTask, deleteTask } = useTasks();
  const [title, setTitle] = useState(editing?.title ?? '');
  const [description, setDescription] = useState(editing?.description ?? '');
  const [date, setDate] = useState(editing?.date ?? defaultDate);
  const [time, setTime] = useState<string | null>(editing?.time ?? null);
  const [timeBlock, setTimeBlock] = useState<TimeBlockId | null>(editing?.timeBlock ?? null);
  const [repeat, setRepeat] = useState(editing?.recurrence ?? emptyRecurrence());
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [showNativeTime, setShowNativeTime] = useState(false);

  const canSave = title.trim().length > 0;
  const timeDate = useMemo(() => timeToDate(time), [time]);

  const save = () => {
    if (!canSave) {
      Alert.alert('Add a title', 'Give this task a short name first.');
      return;
    }
    if (repeat.type === 'weekly' && repeat.days.length === 0) {
      Alert.alert('Pick a day', 'Choose at least one weekday for a weekly task.');
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim(),
      date,
      time,
      timeBlock,
      recurrence: repeat,
    };

    if (editing) {
      updateTask({ ...editing, ...payload });
    } else {
      addTask(payload);
    }
    onClose();
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.topBar}>
          <Pressable onPress={onClose}>
            <Text style={styles.link}>Close</Text>
          </Pressable>
          <Text style={styles.topTitle}>{editing ? 'Edit task' : 'New task'}</Text>
          <Pressable onPress={save}>
            <Text style={[styles.link, styles.save]}>{editing ? 'Save' : 'Add'}</Text>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.label}>Title</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="What do you want to get done?"
            placeholderTextColor={colors.muted}
            style={styles.input}
          />

          <Text style={styles.label}>Description</Text>
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="Optional notes"
            placeholderTextColor={colors.muted}
            style={[styles.input, styles.notes]}
            multiline
          />

          <Text style={styles.label}>Date</Text>
          <Pressable onPress={() => setDatePickerOpen(true)} style={styles.input}>
            <Text style={styles.inputText}>{formatLongDate(date)}</Text>
          </Pressable>

          <Text style={styles.label}>Time</Text>
          <View style={styles.row}>
            <Pressable
              onPress={() => setShowNativeTime(true)}
              style={[styles.input, styles.flex]}
            >
              <Text style={styles.inputText}>{time ? formatTime(time) : 'No time yet'}</Text>
            </Pressable>
            {time ? (
              <Pressable onPress={() => setTime(null)} style={styles.clearBtn}>
                <Text style={styles.clearText}>Clear</Text>
              </Pressable>
            ) : null}
          </View>
          {showNativeTime && Platform.OS !== 'web' ? (
            <DateTimePicker
              value={timeDate}
              mode="time"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onValueChange={(_, selected) => {
                setTime(toTimeValue(selected));
                if (Platform.OS !== 'ios') {
                  setShowNativeTime(false);
                }
              }}
              onDismiss={() => setShowNativeTime(false)}
            />
          ) : null}
          {showNativeTime && Platform.OS === 'web' ? (
            <View style={styles.wrap}>
              {['07:00', '09:00', '12:00', '15:00', '18:00', '20:00'].map((slot) => (
                <Chip
                  key={slot}
                  label={formatTime(slot)}
                  selected={time === slot}
                  onPress={() => {
                    setTime(slot);
                    setShowNativeTime(false);
                  }}
                />
              ))}
            </View>
          ) : null}

          <Text style={styles.label}>Time block</Text>
          <Text style={styles.help}>Leave this unselected unless you want a block like Gym.</Text>
          <View style={styles.wrap}>
            {TIME_BLOCKS.map((block) => (
              <Chip
                key={block.id}
                label={`${block.emoji} ${block.label}`}
                selected={timeBlock === block.id}
                color={block.color}
                soft={block.soft}
                onPress={() => setTimeBlock((current) => (current === block.id ? null : block.id))}
              />
            ))}
          </View>

          <Text style={styles.label}>Repeat</Text>
          <View style={styles.wrap}>
            {REPEAT_OPTIONS.map((option) => (
              <Chip
                key={option.id}
                label={option.label}
                selected={repeat.type === option.id}
                onPress={() =>
                  setRepeat({
                    type: option.id,
                    days: option.id === 'weekly' ? repeat.days : [],
                  })
                }
              />
            ))}
          </View>

          {repeat.type === 'weekly' ? (
            <View style={styles.wrap}>
              {WEEKDAY_CHOICES.map((day) => (
                <Chip
                  key={day.id}
                  label={day.label}
                  selected={repeat.days.includes(day.id)}
                  color={colors.mint}
                  soft={colors.mintSoft}
                  onPress={() =>
                    setRepeat((current) => ({
                      ...current,
                      days: current.days.includes(day.id)
                        ? current.days.filter((item) => item !== day.id)
                        : [...current.days, day.id],
                    }))
                  }
                />
              ))}
            </View>
          ) : null}

          {editing ? (
            <Pressable
              style={styles.deleteBtn}
              onPress={() => {
                deleteTask(editing.id);
                onClose();
              }}
            >
              <Text style={styles.deleteText}>Delete task</Text>
            </Pressable>
          ) : null}
        </ScrollView>

        <DatePickerModal
          visible={datePickerOpen}
          value={date}
          onClose={() => setDatePickerOpen(false)}
          onSelect={(next) => setDate(toISODate(parseISODate(next)))}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topBar: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  topTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.ink,
  },
  link: {
    color: colors.muted,
    fontWeight: '700',
    fontSize: 16,
  },
  save: {
    color: colors.coral,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
    gap: 8,
  },
  label: {
    marginTop: 10,
    fontWeight: '800',
    color: colors.ink,
  },
  help: {
    color: colors.muted,
    marginBottom: 4,
  },
  input: {
    backgroundColor: colors.card,
    borderRadius: radius.sm,
    paddingHorizontal: 14,
    paddingVertical: 13,
    color: colors.ink,
    fontSize: 16,
  },
  inputText: {
    color: colors.ink,
    fontSize: 16,
  },
  notes: {
    minHeight: 90,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  flex: {
    flex: 1,
  },
  clearBtn: {
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  clearText: {
    color: colors.coral,
    fontWeight: '800',
  },
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  deleteBtn: {
    marginTop: 24,
    alignItems: 'center',
    padding: 12,
  },
  deleteText: {
    color: colors.coral,
    fontWeight: '800',
  },
});
