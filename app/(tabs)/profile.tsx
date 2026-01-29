import React, { useState } from 'react';
import { StyleSheet, ScrollView, Platform, TouchableOpacity, FlatList } from 'react-native';
import { useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useUser } from '@/contexts/UserContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { Belief, Critique } from '@/types';
import {
  getBeliefsOwnedByUser,
  getCritiquesWrittenByUser,
  getRevisionsCountByUser,
  getCritiquesForBelief,
} from '@/services/mockData';

export default function ProfileScreen() {
  const router = useRouter();
  const { currentUser } = useUser();
  const colorScheme = useColorScheme();
  const [selectedTab, setSelectedTab] = useState<'beliefs' | 'critiques'>('beliefs');

  // Calculate user statistics
  const ownedBeliefs = getBeliefsOwnedByUser(currentUser.name);
  const critiquesWritten = getCritiquesWrittenByUser(currentUser.name);
  const revisionsCount = getRevisionsCountByUser(currentUser.name);
  const followersCount = 0; // Mock data

  const handleSettingsPress = () => {
    router.push('/settings' as any);
  };

  const handleBeliefPress = (id: string) => {
    router.push(`/belief/${id}` as any);
  };

  const renderBelief = ({ item }: { item: Belief }) => {
    const critiqueCount = getCritiquesForBelief(item.id).length;
    const isRevised = item.updatedAt.getTime() !== item.createdAt.getTime();

    return (
      <TouchableOpacity
        style={[
          styles.contentCard,
          {
            backgroundColor: Colors[colorScheme ?? 'light'].background,
            borderColor: Colors[colorScheme ?? 'light'].icon,
          },
        ]}
        onPress={() => handleBeliefPress(item.id)}
        activeOpacity={0.7}
      >
        <ThemedText type="defaultSemiBold" style={styles.cardTitle} numberOfLines={2}>
          {item.title}
        </ThemedText>
        <ThemedText style={styles.cardDescription} numberOfLines={3}>
          {item.description}
        </ThemedText>
        <ThemedView style={styles.cardMeta}>
          <ThemedText style={styles.metaText}>
            {critiqueCount} {critiqueCount === 1 ? 'critique' : 'critiques'} • v{item.version}
          </ThemedText>
          <ThemedText style={styles.metaText}>
            {isRevised ? 'Updated' : 'Created'}{' '}
            {(isRevised ? item.updatedAt : item.createdAt).toLocaleDateString()}
          </ThemedText>
        </ThemedView>
      </TouchableOpacity>
    );
  };

  const renderCritique = ({ item }: { item: Critique }) => {
    const CRITIQUE_TYPE_LABELS: Record<Critique['type'], string> = {
      'factual-error': 'Factual Error',
      'logical-flaw': 'Logical Flaw',
      'alternative-perspective': 'Alternative',
      'missing-context': 'Missing Context',
    };

    const CRITIQUE_TYPE_COLORS: Record<Critique['type'], string> = {
      'factual-error': '#EF4444',
      'logical-flaw': '#F59E0B',
      'alternative-perspective': '#3B82F6',
      'missing-context': '#F59E0B',
    };

    return (
      <TouchableOpacity
        style={[
          styles.contentCard,
          {
            backgroundColor: Colors[colorScheme ?? 'light'].background,
            borderColor: Colors[colorScheme ?? 'light'].icon,
          },
        ]}
        onPress={() => handleBeliefPress(item.beliefId)}
        activeOpacity={0.7}
      >
        <ThemedView style={styles.critiqueHeader}>
          <ThemedView
            style={[
              styles.critiqueTypeBadge,
              { backgroundColor: CRITIQUE_TYPE_COLORS[item.type] + '20' },
            ]}
          >
            <ThemedText style={[styles.critiqueTypeText, { color: CRITIQUE_TYPE_COLORS[item.type] }]}>
              {CRITIQUE_TYPE_LABELS[item.type]}
            </ThemedText>
          </ThemedView>
          <ThemedView style={styles.critiqueRating}>
            {[...Array(5)].map((_, i) => (
              <IconSymbol
                key={i}
                name={i < item.rating ? 'star.fill' : 'star'}
                size={12}
                color={i < item.rating ? '#F59E0B' : Colors[colorScheme ?? 'light'].icon}
              />
            ))}
          </ThemedView>
        </ThemedView>
        <ThemedText style={styles.cardDescription} numberOfLines={4}>
          {item.content}
        </ThemedText>
        <ThemedText style={styles.metaText}>{item.createdAt.toLocaleDateString()}</ThemedText>
      </TouchableOpacity>
    );
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title">Profile</ThemedText>
        <TouchableOpacity onPress={handleSettingsPress} style={styles.settingsButton}>
          <IconSymbol
            name="gearshape.fill"
            size={24}
            color={Colors[colorScheme ?? 'light'].icon}
          />
        </TouchableOpacity>
      </ThemedView>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Section - Instagram Style */}
        <ThemedView style={styles.profileSection}>
          {/* Avatar on left */}
          <ThemedView
            style={[
              styles.avatarCircle,
              { backgroundColor: Colors[colorScheme ?? 'light'].tint + '20' },
            ]}
          >
            <ThemedText style={styles.avatarText}>
              {currentUser.name
                .split(' ')
                .map((n) => n[0])
                .join('')
                .toUpperCase()}
            </ThemedText>
          </ThemedView>

          {/* Stats on right */}
          <ThemedView style={styles.statsContainer}>
            <ThemedView style={styles.statsRow}>
              <ThemedView style={styles.statItem}>
                <ThemedText type="title" style={styles.statValue}>
                  {ownedBeliefs.length}
                </ThemedText>
                <ThemedText style={styles.statLabel}>Beliefs</ThemedText>
              </ThemedView>
              <ThemedView style={styles.statItem}>
                <ThemedText type="title" style={styles.statValue}>
                  {critiquesWritten.length}
                </ThemedText>
                <ThemedText style={styles.statLabel}>Critiques</ThemedText>
              </ThemedView>
            </ThemedView>
            <ThemedView style={styles.statsRow}>
              <ThemedView style={styles.statItem}>
                <ThemedText type="title" style={styles.statValue}>
                  {revisionsCount}
                </ThemedText>
                <ThemedText style={styles.statLabel}>Revisions</ThemedText>
              </ThemedView>
              <ThemedView style={styles.statItem}>
                <ThemedText type="title" style={styles.statValue}>
                  {followersCount}
                </ThemedText>
                <ThemedText style={[styles.statLabel, styles.followersLabel]}>Followers</ThemedText>
              </ThemedView>
            </ThemedView>
          </ThemedView>
        </ThemedView>

        {/* Name below avatar */}
        <ThemedText type="defaultSemiBold" style={styles.userName}>
          {currentUser.name}
        </ThemedText>

        {/* Tabs */}
        <ThemedView style={styles.tabsContainer}>
          <TouchableOpacity
            style={[
              styles.tab,
              selectedTab === 'beliefs' && {
                borderBottomColor: Colors[colorScheme ?? 'light'].tint,
              },
            ]}
            onPress={() => setSelectedTab('beliefs')}
            activeOpacity={0.7}
          >
            <IconSymbol
              name="doc.text.fill"
              size={20}
              color={
                selectedTab === 'beliefs'
                  ? Colors[colorScheme ?? 'light'].tint
                  : Colors[colorScheme ?? 'light'].icon
              }
            />
            <ThemedText
              style={[
                styles.tabText,
                selectedTab === 'beliefs' && {
                  color: Colors[colorScheme ?? 'light'].tint,
                  fontWeight: '600',
                },
              ]}
            >
              Beliefs
            </ThemedText>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.tab,
              selectedTab === 'critiques' && {
                borderBottomColor: Colors[colorScheme ?? 'light'].tint,
              },
            ]}
            onPress={() => setSelectedTab('critiques')}
            activeOpacity={0.7}
          >
            <IconSymbol
              name="bubble.left.fill"
              size={20}
              color={
                selectedTab === 'critiques'
                  ? Colors[colorScheme ?? 'light'].tint
                  : Colors[colorScheme ?? 'light'].icon
              }
            />
            <ThemedText
              style={[
                styles.tabText,
                selectedTab === 'critiques' && {
                  color: Colors[colorScheme ?? 'light'].tint,
                  fontWeight: '600',
                },
              ]}
            >
              Critiques
            </ThemedText>
          </TouchableOpacity>
        </ThemedView>

        {/* Content */}
        {selectedTab === 'beliefs' ? (
          ownedBeliefs.length > 0 ? (
            ownedBeliefs.map((belief) => (
              <ThemedView key={belief.id}>{renderBelief({ item: belief })}</ThemedView>
            ))
          ) : (
            <ThemedView style={styles.emptyState}>
              <IconSymbol
                name="doc.text"
                size={48}
                color={Colors[colorScheme ?? 'light'].icon}
                style={styles.emptyIcon}
              />
              <ThemedText type="subtitle" style={styles.emptyTitle}>
                No Beliefs Yet
              </ThemedText>
              <ThemedText style={styles.emptyText}>
                Create your first belief to get started.
              </ThemedText>
            </ThemedView>
          )
        ) : critiquesWritten.length > 0 ? (
          critiquesWritten.map((critique) => (
            <ThemedView key={critique.id}>{renderCritique({ item: critique })}</ThemedView>
          ))
        ) : (
          <ThemedView style={styles.emptyState}>
            <IconSymbol
              name="bubble.left"
              size={48}
              color={Colors[colorScheme ?? 'light'].icon}
              style={styles.emptyIcon}
            />
            <ThemedText type="subtitle" style={styles.emptyTitle}>
              No Critiques Yet
            </ThemedText>
            <ThemedText style={styles.emptyText}>
              Write your first critique to help others refine their beliefs.
            </ThemedText>
          </ThemedView>
        )}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 16,
  },
  settingsButton: {
    padding: 4,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: '600',
  },
  statsContainer: {
    flex: 1,
    gap: 8,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 24,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 18,
    marginBottom: 2,
  },
  statLabel: {
    opacity: 0.6,
    fontSize: 12,
  },
  followersLabel: {
    fontSize: 11,
  },
  userName: {
    fontSize: 16,
    marginBottom: 20,
  },
  tabsContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(142, 142, 147, 0.2)',
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabText: {
    fontSize: 15,
  },
  contentCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  cardTitle: {
    fontSize: 16,
    marginBottom: 8,
  },
  cardDescription: {
    fontSize: 14,
    lineHeight: 20,
    opacity: 0.8,
    marginBottom: 8,
  },
  cardMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 12,
    opacity: 0.6,
  },
  critiqueHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  critiqueTypeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  critiqueTypeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  critiqueRating: {
    flexDirection: 'row',
    gap: 2,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: 32,
  },
  emptyIcon: {
    opacity: 0.3,
    marginBottom: 16,
  },
  emptyTitle: {
    marginBottom: 8,
  },
  emptyText: {
    textAlign: 'center',
    opacity: 0.6,
    lineHeight: 20,
  },
});
