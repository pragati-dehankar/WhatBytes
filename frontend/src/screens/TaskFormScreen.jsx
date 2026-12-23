import DateTimePicker from '@react-native-community/datetimepicker';
import { createElement, useCallback, useLayoutEffect, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput as RNTextInput,
  View,
} from 'react-native';
import { Button, HelperText, Icon, IconButton, Text } from 'react-native-paper';
import { useDispatch } from 'react-redux';
import { saveTask } from '../store/taskSlice';
import { priorityBg, priorityColors, theme } from '../theme';
import { parseDateInput, toDateInput } from '../utils/tasks';

const priorities = [
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

export default function TaskFormScreen({ navigation, route }) {
  const existing = route.params?.task;
  const isEdit = Boolean(existing);
  const dispatch = useDispatch();

  const [title, setTitle] = useState(existing?.title || '');
  const [description, setDescription] = useState(existing?.description || '');
  const [dueDate, setDueDate] = useState(existing?.dueDate || new Date());
  const [priority, setPriority] = useState(existing?.priority || 'medium');
  const [showPicker, setShowPicker] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const saveRef = useRef(null);

  const onSave = useCallback(async () => {
    setError('');
    setSaving(true);
    try {
      await dispatch(
        saveTask({
          id: existing?.id,
          data: { title, description, dueDate, priority },
        }),
      ).unwrap();
      navigation.goBack();
    } catch (err) {
      setError(err.message || 'Could not save task.');
      setSaving(false);
    }
  }, [description, dispatch, dueDate, existing?.id, navigation, priority, title]);

  saveRef.current = onSave;

  useLayoutEffect(() => {
    if (isEdit) {
      navigation.setOptions({
        title: 'Edit your task',
        headerStyle: { backgroundColor: theme.colors.primary },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: { fontWeight: '700', color: '#FFFFFF' },
        headerRight: () => (
          <IconButton
            icon="check"
            iconColor="#FFFFFF"
            size={24}
            disabled={saving}
            onPress={() => saveRef.current?.()}
          />
        ),
      });
    } else {
      navigation.setOptions({
        title: 'Add new task',
        headerStyle: { backgroundColor: theme.colors.background },
        headerTintColor: '#1A1C29',
        headerTitleStyle: { fontWeight: '700', color: '#1A1C29' },
        headerRight: undefined,
      });
    }
  }, [isEdit, navigation, saving]);

  function onNativeDateChange(event, selected) {
    setShowPicker(Platform.OS === 'ios');
    if (event.type === 'set' && selected) {
      setDueDate(selected);
    }
  }

  function onWebDateChange(event) {
    const parsed = parseDateInput(event.target.value);
    if (parsed) setDueDate(parsed);
  }

  const formattedDate = dueDate.toLocaleDateString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.container}>
        <View style={isEdit ? styles.editForm : styles.addCard}>
          <View style={styles.field}>
            <Text variant="labelLarge" style={styles.label}>
              Task Name
            </Text>
            <RNTextInput
              style={[styles.input, isEdit && styles.editInput]}
              placeholder="e.g. Deliver order #101"
              placeholderTextColor="#7C8094"
              value={title}
              onChangeText={setTitle}
              maxLength={200}
              editable={!saving}
            />
          </View>

          <View style={styles.field}>
            <Text variant="labelLarge" style={styles.label}>
              Description
            </Text>
            <RNTextInput
              style={[styles.input, styles.textArea, isEdit && styles.editInput]}
              placeholder="Add details or address (optional)"
              placeholderTextColor="#7C8094"
              value={description}
              onChangeText={setDescription}
              multiline
              textAlignVertical="top"
              maxLength={2000}
              editable={!saving}
            />
          </View>

          <View style={styles.field}>
            <Text variant="labelLarge" style={styles.label}>
              Due Date
            </Text>

            {Platform.OS === 'web' ? (
              createElement('input', {
                type: 'date',
                value: toDateInput(dueDate),
                onChange: onWebDateChange,
                disabled: saving,
                style: isEdit ? webEditDateStyle : webAddDateStyle,
              })
            ) : (
              <>
                <Pressable
                  onPress={() => setShowPicker(true)}
                  disabled={saving}
                  style={[styles.dateRow, isEdit && styles.editRow]}
                >
                  <Text style={styles.dateText}>{formattedDate}</Text>
                  <Icon source="calendar-outline" size={20} color="#434659" />
                </Pressable>
                {showPicker ? (
                  <DateTimePicker value={dueDate} mode="date" onChange={onNativeDateChange} />
                ) : null}
              </>
            )}
          </View>

          <View style={styles.field}>
            <Text variant="labelLarge" style={styles.label}>
              Priority
            </Text>
            <View style={styles.priorityRow}>
              {priorities.map((p) => {
                const active = priority === p.value;
                return (
                  <Pressable
                    key={p.value}
                    onPress={() => setPriority(p.value)}
                    disabled={saving}
                    style={[
                      styles.priorityPill,
                      active && {
                        backgroundColor: priorityBg[p.value],
                        borderColor: priorityColors[p.value],
                      },
                    ]}
                  >
                    <Text
                      variant="labelLarge"
                      style={[
                        styles.priorityLabel,
                        active && { color: priorityColors[p.value], fontWeight: '700' },
                      ]}
                    >
                      {p.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {error ? (
            <HelperText type="error" padding="none">
              {error}
            </HelperText>
          ) : null}
        </View>

        <Button
          mode="contained"
          onPress={onSave}
          loading={saving}
          disabled={saving}
          style={styles.saveBtn}
          contentStyle={styles.savePad}
          labelStyle={styles.saveLabel}
        >
          {isEdit ? 'Save Changes' : 'Save Task'}
        </Button>
      </View>
    </ScrollView>
  );
}

const webBaseDateStyle = {
  height: 50,
  padding: '0 14px',
  border: '1px solid #D8DAE5',
  fontSize: 15,
  fontFamily: 'inherit',
  backgroundColor: '#FFFFFF',
  color: '#1A1C29',
  width: '100%',
  boxSizing: 'border-box',
};

const webAddDateStyle = { ...webBaseDateStyle, borderRadius: 24 };
const webEditDateStyle = { ...webBaseDateStyle, borderRadius: 12 };

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 1,
    alignItems: 'center',
    padding: 16,
    paddingBottom: 32,
  },
  container: {
    width: '100%',
    maxWidth: 560,
    gap: 16,
  },
  addCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E4E6EF',
    padding: 18,
    gap: 16,
  },
  editForm: {
    gap: 14,
  },
  field: {
    gap: 7,
  },
  label: {
    color: '#5F6377',
    fontWeight: '500',
  },
  input: {
    borderWidth: 1,
    borderColor: theme.colors.outline,
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 13,
    fontSize: 15,
    color: '#1A1C29',
    backgroundColor: '#FFFFFF',
  },
  editInput: {
    borderRadius: 12,
    borderColor: '#E4E6EF',
  },
  textArea: {
    minHeight: 110,
    borderRadius: 18,
    paddingTop: 14,
  },
  dateRow: {
    height: 50,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    borderRadius: 24,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
  },
  editRow: {
    borderRadius: 12,
    borderColor: '#E4E6EF',
  },
  dateText: {
    fontSize: 15,
    color: '#1A1C29',
  },
  priorityRow: {
    flexDirection: 'row',
    gap: 10,
  },
  priorityPill: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E4E6EF',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  priorityLabel: {
    color: '#5F6377',
    fontWeight: '500',
  },
  saveBtn: {
    borderRadius: 14,
  },
  savePad: {
    height: 50,
  },
  saveLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
});
