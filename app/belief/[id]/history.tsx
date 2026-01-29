import React from 'react';
import { StyleSheet, FlatList, Platform } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { getRevisionHistory } from '@/services/mockData';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { RevisionHistory } from '@/types';

export default function HistoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colorScheme = useColorScheme();

  const history = getRevisionHistory(id || '').sort((a, b) => b.version - a.version);

  const renderHistoryItem = ({ item, index }: { item: RevisionHistory; index: number }) => {
    const isFirst = index === 0;
    const isLast = index === history.length - 1;

    return (
      <ThemedView style={styles.historyItem}>
        {/* Timeline connector */}
        <ThemedView style={styles.timelineColumn}>
          {!isFirst && (
            <ThemedView
              style={[
                styles.timelineLine,
                { backgroundColor: Colors[colorScheme ?? 'light'].icon },
              ]}
            />
          )}
          <ThemedView
            style={[
              styles.timelineDot,
              isFirst && {
                backgroundColor: Colors[colorScheme ?? 'light'].tint,
                borderColor: Colors[colorScheme ?? 'light'].tint,
              },
              !isFirst && {
                backgroundColor: Colors[colorScheme ?? 'light'].background,
                borderColor: Colors[colorScheme ?? 'light'].icon,
              },
            ]}
          >
            {isFirst && <IconSymbol name="checkmark" size={12} color="#FFFFFF" />}
          </ThemedView>
          {!isLast && (
            <ThemedView
              style={[
                styles.timelineLine,
                styles.timelineLineBottom,
                { backgroundColor: Colors[colorScheme ?? 'light'].icon },
              ]}
            />
          )}
        </ThemedView>

        {/* Content */}
        <ThemedView
          style={[
            styles.contentCard,
            {
              backgroundColor: Colors[colorScheme ?? 'light'].background,
              borderColor: Colors[colorScheme ?? 'light'].icon,
            },
            isFirst && {
              borderColor: Colors[colorScheme ?? 'light'].tint,
              borderWidth: 2,
            },
          ]}
        >
          <ThemedView style={styles.cardHeader}>
            <ThemedView style={styles.versionBadge}>
              <ThemedText
                type="defaultSemiBold"
                style={[
                  styles.versionText,
                  isFirst && { color: Colors[colorScheme ?? 'light'].tint },
                ]}
              >
                v{item.version}
              </ThemedText>
              {isFirst && (
                <ThemedView
                  style={[
                    styles.currentBadge,
                    { backgroundColor: Colors[colorScheme ?? 'light'].tint },
                  ]}
                >
                  <ThemedText style={styles.currentBadgeText}>Current</ThemedText>
                </ThemedView>
              )}
            </ThemedView>
            <ThemedText style={styles.timestamp}>
              {item.timestamp.toLocaleDateString()}
            </ThemedText>
          </ThemedView>

          <ThemedText style={styles.changes}>{item.changes}</ThemedText>

          <ThemedView style={styles.authorRow}>
            <IconSymbol
              name="person.fill"
              size={14}
              color={Colors[colorScheme ?? 'light'].icon}
            />
            <ThemedText style={styles.authorText}>{item.author}</ThemedText>
          </ThemedView>
        </ThemedView>
      </ThemedView>
    );
  };

  const renderEmpty = () => (
    <ThemedView style={styles.emptyContainer}>
      <IconSymbol
        name="clock"
        size={48}
        color={Colors[colorScheme ?? 'light'].icon}
        style={styles.emptyIcon}
      />
      <ThemedText type="subtitle" style={styles.emptyTitle}>
        No Revision History
      </ThemedText>
      <ThemedText style={styles.emptyText}>
        This belief has no recorded revisions yet.
      </ThemedText>
    </ThemedView>
  );

  return (
    <ThemedView style={styles.container}>
      <FlatList
        data={history}
        renderItem={renderHistoryItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          history.length === 0 && styles.listContentEmpty,
        ]}
        ListEmptyComponent={renderEmpty}
        showsVerticalScrollIndicator={false}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  listContentEmpty: {
    flexGrow: 1,
  },
  historyItem: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  timelineColumn: {
    width: 40,
    alignItems: 'center',
    marginRight: 12,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    opacity: 0.3,
  },
  timelineLineBottom: {
    position: 'absolute',
    top: 24,
    bottom: -16,
  },
  timelineDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentCard: {
    flex: 1,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  versionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  versionText: {
    fontSize: 18,
  },
  currentBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  currentBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  timestamp: {
    fontSize: 13,
    opacity: 0.6,
  },
  changes: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 12,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  authorText: {
    fontSize: 13,
    opacity: 0.7,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyIcon: {
    marginBottom: 16,
    opacity: 0.3,
  },
  emptyTitle: {
    marginBottom: 8,
  },
  emptyText: {
    textAlign: 'center',
    opacity: 0.6,
  },
});
