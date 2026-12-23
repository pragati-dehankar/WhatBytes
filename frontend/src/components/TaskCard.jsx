import { StyleSheet, View } from 'react-native';
import { Card, Checkbox, Icon, IconButton, Text } from 'react-native-paper';
import { priorityBg, priorityColors } from '../theme';
import { formatDueDate, isOverdue } from '../utils/tasks';

export default function TaskCard({ task, onPress, onToggle, onDelete }) {
  const overdue = isOverdue(task);
  const label = task.priority[0].toUpperCase() + task.priority.slice(1);

  return (
    <Card mode="contained" onPress={onPress} style={styles.card}>
      <View style={styles.row}>
        <Checkbox.Android
          status={task.isCompleted ? 'checked' : 'unchecked'}
          onPress={onToggle}
        />

        <View style={styles.content}>
          <View style={styles.titleRow}>
            <Text
              variant="titleMedium"
              numberOfLines={1}
              style={[styles.title, task.isCompleted && styles.done]}
            >
              {task.title}
            </Text>

            <View style={[styles.badge, { backgroundColor: priorityBg[task.priority] }]}>
              <Text
                variant="labelSmall"
                style={[styles.badgeText, { color: priorityColors[task.priority] }]}
              >
                {label}
              </Text>
            </View>
          </View>

          {task.description ? (
            <Text
              variant="bodySmall"
              numberOfLines={2}
              style={[styles.desc, task.isCompleted && styles.faded]}
            >
              {task.description}
            </Text>
          ) : null}

          <View style={styles.meta}>
            <Icon
              source="calendar-blank-outline"
              size={14}
              color={overdue ? '#D93025' : '#6B7085'}
            />
            <Text variant="labelSmall" style={[styles.date, overdue && styles.overdue]}>
              {formatDueDate(task.dueDate)}
              {overdue ? ' · Overdue' : ''}
            </Text>
            {task.isCompleted ? (
              <Text variant="labelSmall" style={styles.donePill}>
                Completed
              </Text>
            ) : null}
          </View>
        </View>

        <IconButton
          icon="trash-can-outline"
          size={19}
          iconColor="#7C8094"
          accessibilityLabel={`Delete ${task.title}`}
          onPress={onDelete}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E4E6EF',
    borderRadius: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingLeft: 8,
    paddingRight: 4,
    gap: 4,
  },
  content: {
    flex: 1,
    gap: 5,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  title: {
    flex: 1,
    fontWeight: '600',
    color: '#1A1C29',
  },
  done: {
    color: '#7C8094',
  },
  desc: {
    color: '#5F6377',
    lineHeight: 18,
  },
  faded: {
    opacity: 0.65,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  date: {
    color: '#6B7085',
  },
  overdue: {
    color: '#D93025',
    fontWeight: '600',
  },
  donePill: {
    color: '#1E8E3E',
    fontWeight: '600',
    marginLeft: 4,
  },
  badge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 8,
  },
  badgeText: {
    fontWeight: '600',
    fontSize: 11,
  },
});
