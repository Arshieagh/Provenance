import React from 'react';
import { StyleSheet, ScrollView, TouchableOpacity, Platform } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { CritiqueType } from '@/types';

interface CritiqueTypeFilterProps {
  selectedType: CritiqueType | 'all';
  onSelectType: (type: CritiqueType | 'all') => void;
  counts: Record<CritiqueType | 'all', number>;
}

const CRITIQUE_TYPE_LABELS: Record<CritiqueType | 'all', string> = {
  all: 'All',
  'factual-error': 'Factual Error',
  'logical-flaw': 'Logical Flaw',
  'alternative-perspective': 'Alternative',
  'missing-context': 'Missing Context',
};

const CRITIQUE_TYPE_COLORS: Record<CritiqueType, string> = {
  'factual-error': '#EF4444',
  'logical-flaw': '#F59E0B',
  'alternative-perspective': '#3B82F6',
  'missing-context': '#F59E0B',
};

export function CritiqueTypeFilter({
  selectedType,
  onSelectType,
  counts,
}: CritiqueTypeFilterProps) {
  const colorScheme = useColorScheme();

  const renderPill = (type: CritiqueType | 'all') => {
    const isSelected = selectedType === type;
    const count = counts[type] || 0;
    const label = CRITIQUE_TYPE_LABELS[type];

    return (
      <TouchableOpacity
        key={type}
        style={[
          styles.pill,
          {
            backgroundColor: isSelected
              ? Colors[colorScheme ?? 'light'].tint
              : 'rgba(142, 142, 147, 0.15)',
            borderColor: isSelected
              ? Colors[colorScheme ?? 'light'].tint
              : 'transparent',
          },
        ]}
        onPress={() => onSelectType(type)}
        activeOpacity={0.7}
      >
        <ThemedText
          style={[
            styles.pillText,
            isSelected && { color: '#FFFFFF' },
          ]}
        >
          {label} ({count})
        </ThemedText>
      </TouchableOpacity>
    );
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {renderPill('all')}
        {renderPill('factual-error')}
        {renderPill('logical-flaw')}
        {renderPill('alternative-perspective')}
        {renderPill('missing-context')}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 12,
  },
  scrollContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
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
  pillText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
