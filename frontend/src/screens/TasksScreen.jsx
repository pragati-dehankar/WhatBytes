import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import {
  ActivityIndicator,
  Avatar,
  Button,
  Dialog,
  Icon,
  Portal,
  Snackbar,
  Text,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import FilterBar from '../components/FilterBar';
import TaskCard from '../components/TaskCard';
import { clearError, removeTask, resetFilters, setFilter, toggleTask } from '../store/taskSlice';
import { theme } from '../theme';
import { filterTasks } from '../utils/tasks';

const statusOptions = [
  { value: 'all', label: 'All' },
  { value: 'incomplete', label: 'Active' },
  { value: 'completed', label: 'Completed' },
];

const priorityOptions = [
  { value: 'all', label: 'Any priority' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

function getInitials(name, email) {
  const text = (name || email || 'U').trim();
  const parts = text.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return text.slice(0, 2).toUpperCase();
}

export default function TasksScreen({ navigation }) {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const { items, filter, loading, error } = useSelector((state) => state.tasks);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const visible = useMemo(() => filterTasks(items, filter), [items, filter]);
  const filtered = filter.priority !== 'all' || filter.status !== 'all';

  const completedCount = items.filter((t) => t.isCompleted).length;
  const pendingCount = items.length - completedCount;
  const highCount = items.filter((t) => !t.isCompleted && t.priority === 'high').length;
  const progress = items.length ? Math.round((completedCount / items.length) * 100) : 0;

  const displayName = user?.name?.trim() || user?.email?.split('@')[0] || 'there';

  function confirmDelete() {
    if (!deleteTarget) return;
    dispatch(removeTask(deleteTarget.id));
    setDeleteTarget(null);
  }

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <View style={styles.container}>
        <FlatList
          data={loading && items.length === 0 ? [] : visible}
          keyExtractor={(task) => task.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View style={styles.headerBlock}>
              <View style={styles.greetingRow}>
                <View style={styles.greetingText}>
                  <Text variant="bodyMedium" style={styles.greetingSub}>
                    Welcome back,
                  </Text>
                  <Text variant="headlineSmall" style={styles.greetingName} numberOfLines={1}>
                    {displayName}
                  </Text>
                </View>

                <Pressable onPress={() => navigation.navigate('Profile')}>
                  <Avatar.Text
                    size={42}
                    label={getInitials(user?.name, user?.email)}
                    style={styles.avatar}
                    labelStyle={styles.avatarLabel}
                  />
                </Pressable>
              </View>

              <View style={styles.statsGrid}>
                <View style={[styles.statCard, styles.statPrimary]}>
                  <View style={styles.statTop}>
                    <Text variant="headlineMedium" style={styles.statNumLight}>
                      {pendingCount}
                    </Text>
                    <View style={styles.statIconLight}>
                      <Icon source="clock-outline" size={18} color="#FFFFFF" />
                    </View>
                  </View>
                  <Text variant="labelMedium" style={styles.statLabelLight}>
                    Open Tasks
                  </Text>
                </View>

                <View style={[styles.statCard, styles.statSoft]}>
                  <View style={styles.statTop}>
                    <Text variant="headlineMedium" style={styles.statNumDark}>
                      {completedCount}
                    </Text>
                    <View style={styles.statIconGreen}>
                      <Icon source="check-circle-outline" size={18} color="#1E8E3E" />
                    </View>
                  </View>
                  <Text variant="labelMedium" style={styles.statLabelDark}>
                    Completed
                  </Text>
                </View>
              </View>

              <View style={styles.progressCard}>
                <View style={styles.progressHeader}>
                  <Text variant="labelLarge" style={styles.progressTitle}>
                    Task Progress
                  </Text>
                  <Text variant="labelMedium" style={styles.progressMeta}>
                    {highCount > 0 ? `${highCount} high priority · ` : ''}
                    {progress}%
                  </Text>
                </View>
                <View style={styles.progressTrack}>
                  <View style={[styles.progressFill, { width: `${progress}%` }]} />
                </View>
              </View>

              <View style={styles.sectionHeader}>
                <Text variant="titleMedium" style={styles.sectionTitle}>
                  My Tasks
                </Text>
                <Text variant="labelMedium" style={styles.sectionCount}>
                  {visible.length} shown
                </Text>
              </View>

              <View style={styles.filters}>
                <FilterBar
                  options={statusOptions}
                  selected={filter.status}
                  onSelect={(status) => dispatch(setFilter({ status }))}
                />
                <FilterBar
                  options={priorityOptions}
                  selected={filter.priority}
                  onSelect={(priority) => dispatch(setFilter({ priority }))}
                />
              </View>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.cardWrap}>
              <TaskCard
                task={item}
                onPress={() => navigation.navigate('TaskForm', { task: item })}
                onToggle={() => dispatch(toggleTask(item))}
                onDelete={() => setDeleteTarget(item)}
              />
            </View>
          )}
          ListEmptyComponent={
            loading && items.length === 0 ? (
              <View style={styles.empty}>
                <ActivityIndicator color={theme.colors.primary} />
              </View>
            ) : (
              <View style={styles.empty}>
                <View style={styles.emptyIcon}>
                  <Icon source="clipboard-text-outline" size={28} color={theme.colors.primary} />
                </View>
                <Text variant="titleMedium" style={styles.emptyTitle}>
                  {filtered ? 'No matching tasks' : 'No tasks yet'}
                </Text>
                <Text variant="bodyMedium" style={styles.emptyText}>
                  {filtered
                    ? 'Try clearing your filters to see everything.'
                    : 'Tap Add New Task below to create your first one.'}
                </Text>
                {filtered ? (
                  <Button
                    mode="outlined"
                    onPress={() => dispatch(resetFilters())}
                    style={styles.resetBtn}
                  >
                    Clear filters
                  </Button>
                ) : null}
              </View>
            )
          }
        />

        <View style={styles.bottomBar}>
          <Button
            mode="contained"
            icon="plus"
            onPress={() => navigation.navigate('TaskForm')}
            style={styles.addBtn}
            contentStyle={styles.addBtnPad}
            labelStyle={styles.addBtnLabel}
          >
            Add New Task
          </Button>
        </View>
      </View>

      <Portal>
        <Dialog visible={Boolean(deleteTarget)} onDismiss={() => setDeleteTarget(null)}>
          <Dialog.Title>Delete task?</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">
              {deleteTarget ? `"${deleteTarget.title}" will be permanently removed.` : ''}
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDeleteTarget(null)}>Cancel</Button>
            <Button textColor="#D93025" onPress={confirmDelete}>
              Delete
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      <Snackbar visible={Boolean(error)} onDismiss={() => dispatch(clearError())}>
        {error}
      </Snackbar>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  container: {
    flex: 1,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
  list: {
    flexGrow: 1,
    paddingBottom: 92,
  },
  headerBlock: {
    paddingTop: 12,
    paddingBottom: 14,
    gap: 14,
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    gap: 12,
  },
  greetingText: {
    flex: 1,
  },
  greetingSub: {
    color: '#6B7085',
  },
  greetingName: {
    fontWeight: '700',
    color: '#1A1C29',
  },
  avatar: {
    backgroundColor: theme.colors.secondaryContainer,
  },
  avatarLabel: {
    color: theme.colors.primary,
    fontWeight: '700',
    fontSize: 15,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
  },
  statCard: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    gap: 6,
  },
  statPrimary: {
    backgroundColor: theme.colors.primary,
  },
  statSoft: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E4E6EF',
  },
  statTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statNumLight: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  statLabelLight: {
    color: '#ECEAFF',
    fontWeight: '500',
  },
  statIconLight: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statNumDark: {
    color: '#1A1C29',
    fontWeight: '700',
  },
  statLabelDark: {
    color: '#5F6377',
    fontWeight: '500',
  },
  statIconGreen: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#E6F4EA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressCard: {
    marginHorizontal: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E4E6EF',
    borderRadius: 14,
    padding: 14,
    gap: 10,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressTitle: {
    color: '#1A1C29',
    fontWeight: '600',
  },
  progressMeta: {
    color: '#6B7085',
  },
  progressTrack: {
    height: 7,
    borderRadius: 99,
    backgroundColor: theme.colors.secondaryContainer,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 99,
    backgroundColor: theme.colors.primary,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginTop: 2,
  },
  sectionTitle: {
    fontWeight: '700',
    color: '#1A1C29',
  },
  sectionCount: {
    color: '#6B7085',
  },
  filters: {
    gap: 8,
  },
  cardWrap: {
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 44,
    paddingHorizontal: 24,
    gap: 8,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: theme.colors.secondaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: {
    fontWeight: '600',
    color: '#1A1C29',
  },
  emptyText: {
    color: '#6B7085',
    textAlign: 'center',
  },
  resetBtn: {
    marginTop: 6,
    borderRadius: 10,
  },
  bottomBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 14,
  },
  addBtn: {
    borderRadius: 14,
  },
  addBtnPad: {
    height: 50,
  },
  addBtnLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
});
