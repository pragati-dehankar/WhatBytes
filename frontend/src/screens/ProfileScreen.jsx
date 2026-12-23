import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Avatar, Divider, HelperText, Icon, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import { logout } from '../../../backend/authService';
import { hasFirebase } from '../../../backend/firebase';
import { theme } from '../theme';

function getInitials(name, email) {
  const text = (name || email || 'U').trim();
  const parts = text.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return text.slice(0, 2).toUpperCase();
}

export default function ProfileScreen() {
  const user = useSelector((state) => state.auth.user);
  const tasks = useSelector((state) => state.tasks.items);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const done = tasks.filter((t) => t.isCompleted).length;
  const pending = tasks.length - done;
  const rate = tasks.length ? Math.round((done / tasks.length) * 100) : 0;

  const stats = [
    {
      label: 'Pending',
      value: pending,
      icon: 'clock-outline',
      color: '#D97706',
      bg: '#FEF3DC',
    },
    {
      label: 'Total Tasks',
      value: tasks.length,
      icon: 'format-list-checks',
      color: theme.colors.primary,
      bg: theme.colors.secondaryContainer,
    },
    {
      label: 'Completed',
      value: done,
      icon: 'check-circle-outline',
      color: '#1E8E3E',
      bg: '#E6F4EA',
    },
  ];

  async function onLogout() {
    setError('');
    setBusy(true);
    try {
      await logout();
    } catch (err) {
      setError(err.message || 'Could not sign out.');
      setBusy(false);
    }
  }

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <View style={styles.header}>
            <View style={styles.avatarWrap}>
              <Avatar.Text
                size={96}
                label={getInitials(user?.name, user?.email)}
                style={styles.avatar}
                labelStyle={styles.avatarLabel}
              />
              <View style={styles.avatarBadge}>
                <Icon
                  source={hasFirebase ? 'cloud-check-outline' : 'database-outline'}
                  size={16}
                  color="#FFFFFF"
                />
              </View>
            </View>

            <Text variant="headlineSmall" style={styles.name}>
              {user?.name || 'Task Manager User'}
            </Text>
            <Text variant="bodyMedium" style={styles.email}>
              {user?.email}
            </Text>
          </View>

          <View style={styles.statsRow}>
            {stats.map((s) => (
              <View key={s.label} style={styles.statCol}>
                <View style={[styles.statIconBox, { backgroundColor: s.bg }]}>
                  <Icon source={s.icon} size={22} color={s.color} />
                </View>
                <Text variant="titleLarge" style={styles.statValue}>
                  {s.value}
                </Text>
                <Text variant="labelSmall" style={styles.statLabel}>
                  {s.label}
                </Text>
              </View>
            ))}
          </View>

          <Text variant="titleMedium" style={styles.sectionTitle}>
            Account
          </Text>

          <View style={styles.card}>
            <View style={styles.settingRow}>
              <Icon source="database-outline" size={20} color="#434659" />
              <Text variant="bodyMedium" style={styles.settingLabel}>
                Storage
              </Text>
              <Text variant="bodyMedium" style={styles.settingValue}>
                {hasFirebase ? 'Firebase Cloud' : 'Local SQLite'}
              </Text>
            </View>

            <Divider style={styles.divider} />

            <View style={styles.settingRow}>
              <Icon source="email-outline" size={20} color="#434659" />
              <Text variant="bodyMedium" style={styles.settingLabel}>
                Email
              </Text>
              <Text
                variant="bodyMedium"
                style={styles.settingValue}
                numberOfLines={1}
              >
                {user?.email}
              </Text>
            </View>

            <Divider style={styles.divider} />

            <View style={styles.settingRow}>
              <Icon source="chart-donut" size={20} color="#434659" />
              <Text variant="bodyMedium" style={styles.settingLabel}>
                Completion Rate
              </Text>
              <Text variant="bodyMedium" style={styles.settingValue}>
                {rate}%
              </Text>
            </View>

            <Divider style={styles.divider} />

            <Pressable
              onPress={onLogout}
              disabled={busy}
              style={styles.settingRow}
            >
              <Icon source="logout" size={20} color="#D93025" />
              <Text variant="bodyMedium" style={styles.logoutText}>
                {busy ? 'Signing out...' : 'Sign out'}
              </Text>
              <Icon source="chevron-right" size={20} color="#D93025" />
            </Pressable>
          </View>

          {error ? (
            <HelperText type="error" padding="none">
              {error}
            </HelperText>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scroll: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 28,
  },
  container: {
    width: '100%',
    maxWidth: 480,
    gap: 20,
  },
  header: {
    alignItems: 'center',
    gap: 6,
  },
  avatarWrap: {
    position: 'relative',
    marginBottom: 6,
  },
  avatar: {
    backgroundColor: theme.colors.primary,
  },
  avatarLabel: {
    fontWeight: '700',
    fontSize: 32,
  },
  avatarBadge: {
    position: 'absolute',
    right: 0,
    bottom: 2,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: theme.colors.primary,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    fontWeight: '700',
    color: '#1A1C29',
  },
  email: {
    color: '#6B7085',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  statCol: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  statIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    fontWeight: '700',
    color: '#1A1C29',
  },
  statLabel: {
    color: '#6B7085',
  },
  sectionTitle: {
    fontWeight: '700',
    color: '#1A1C29',
    marginBottom: -8,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E4E6EF',
    paddingHorizontal: 16,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    gap: 12,
  },
  settingLabel: {
    color: '#1A1C29',
    fontWeight: '500',
    flex: 1,
  },
  settingValue: {
    color: '#6B7085',
    maxWidth: '55%',
  },
  logoutText: {
    flex: 1,
    color: '#D93025',
    fontWeight: '600',
  },
  divider: {
    backgroundColor: '#ECEEF5',
  },
});
