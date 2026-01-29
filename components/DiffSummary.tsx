import React, { useState } from 'react';
import { StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';

interface DiffSummaryProps {
  fromVersion: number;
  toVersion: number;
  summary: string;
}

export function DiffSummary({ fromVersion, toVersion, summary }: DiffSummaryProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const colorScheme = useColorScheme();

  return (
    <ThemedView
      style={[
        styles.container,
        {
          backgroundColor: Colors[colorScheme ?? 'light'].background,
          borderColor: Colors[colorScheme ?? 'light'].icon,
        },
      ]}
    >
      <TouchableOpacity
        style={styles.header}
        onPress={() => setIsExpanded(!isExpanded)}
        activeOpacity={0.7}
      >
        <ThemedView style={styles.headerLeft}>
          <IconSymbol
            name="arrow.triangle.2.circlepath"
            size={16}
            color={Colors[colorScheme ?? 'light'].tint}
          />
          <ThemedText type="defaultSemiBold" style={styles.headerText}>
            Changes: v{fromVersion} → v{toVersion}
          </ThemedText>
        </ThemedView>
        <IconSymbol
          name={isExpanded ? 'chevron.up' : 'chevron.down'}
          size={16}
          color={Colors[colorScheme ?? 'light'].icon}
        />
      </TouchableOpacity>

      {isExpanded && (
        <ThemedView style={styles.content}>
          <ThemedText style={styles.summaryText}>{summary}</ThemedText>
        </ThemedView>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    borderWidth: 1,
    marginVertical: 12,
    marginHorizontal: 16,
    overflow: 'hidden',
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  headerText: {
    fontSize: 15,
  },
  content: {
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
  summaryText: {
    fontSize: 14,
    lineHeight: 20,
    fontStyle: 'italic',
  },
});
