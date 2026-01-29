import React from 'react';
import { StyleSheet, FlatList, TouchableOpacity, Platform } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { getCritiquesForBelief } from '@/services/mockData';
import { useToast } from '@/contexts/ToastContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { Critique } from '@/types';

export default function CritiquesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { showToast } = useToast();
  const colorScheme = useColorScheme();

  const critiques = getCritiquesForBelief(id || '');

  const handleAddCritique = () => {
    showToast('Critique added successfully!', 'success');
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }).map((_, index) => (
      <IconSymbol
        key={index}
        name={index < rating ? 'star.fill' : 'star'}
        size={14}
        color={index < rating ? '#F59E0B' : Colors[colorScheme ?? 'light'].icon}
      />
    ));
  };

  const renderCritique = ({ item }: { item: Critique }) => (
    <ThemedView
      style={[
        styles.critiqueCard,
        {
          backgroundColor: Colors[colorScheme ?? 'light'].background,
          borderColor: Colors[colorScheme ?? 'light'].icon,
        },
      ]}
    >
      <ThemedView style={styles.critiqueHeader}>
        <ThemedView>
          <ThemedText type="defaultSemiBold" style={styles.critiqueAuthor}>
            {item.author}
          </ThemedText>
          <ThemedText style={styles.critiqueDate}>
            {item.createdAt.toLocaleDateString()}
          </ThemedText>
        </ThemedView>
        <ThemedView style={styles.ratingContainer}>{renderStars(item.rating)}</ThemedView>
      </ThemedView>
      <ThemedText style={styles.critiqueContent}>{item.content}</ThemedText>
    </ThemedView>
  );

  const renderEmpty = () => (
    <ThemedView style={styles.emptyContainer}>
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
        Be the first to add a critique for this belief.
      </ThemedText>
    </ThemedView>
  );

  return (
    <ThemedView style={styles.container}>
      <FlatList
        data={critiques}
        renderItem={renderCritique}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          critiques.length === 0 && styles.listContentEmpty,
        ]}
        ListEmptyComponent={renderEmpty}
        showsVerticalScrollIndicator={false}
      />

      <ThemedView
        style={[
          styles.footer,
          {
            borderTopColor: Colors[colorScheme ?? 'light'].icon,
          },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.addButton,
            {
              backgroundColor: Colors[colorScheme ?? 'light'].tint,
            },
          ]}
          onPress={handleAddCritique}
          activeOpacity={0.8}
        >
          <IconSymbol name="plus" size={20} color="#FFFFFF" />
          <ThemedText style={styles.addButtonText}>Add Critique</ThemedText>
        </TouchableOpacity>
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    padding: 16,
    paddingBottom: 100,
  },
  listContentEmpty: {
    flexGrow: 1,
  },
  critiqueCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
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
  critiqueHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  critiqueAuthor: {
    fontSize: 16,
    marginBottom: 2,
  },
  critiqueDate: {
    fontSize: 12,
    opacity: 0.6,
  },
  ratingContainer: {
    flexDirection: 'row',
    gap: 2,
  },
  critiqueContent: {
    fontSize: 15,
    lineHeight: 22,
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
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    paddingBottom: Platform.OS === 'ios' ? 32 : 16,
    borderTopWidth: 1,
    opacity: 0.97,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 12,
    padding: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
