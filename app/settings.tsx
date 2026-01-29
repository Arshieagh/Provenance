import React from 'react';
import { StyleSheet, ScrollView, TouchableOpacity, Platform } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';

export default function SettingsScreen() {
  const colorScheme = useColorScheme();

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Account Section */}
        <ThemedView style={styles.sectionHeader}>
          <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>
            Account
          </ThemedText>
        </ThemedView>
        <ThemedView
          style={[
            styles.card,
            {
              backgroundColor: Colors[colorScheme ?? 'light'].background,
              borderColor: Colors[colorScheme ?? 'light'].icon,
            },
          ]}
        >
          <TouchableOpacity style={styles.settingRow} activeOpacity={0.7}>
            <ThemedView style={styles.settingLeft}>
              <IconSymbol
                name="person.fill"
                size={20}
                color={Colors[colorScheme ?? 'light'].icon}
              />
              <ThemedText style={styles.settingLabel}>Edit Profile</ThemedText>
            </ThemedView>
            <IconSymbol
              name="chevron.right"
              size={16}
              color={Colors[colorScheme ?? 'light'].icon}
            />
          </TouchableOpacity>

          <ThemedView style={styles.settingDivider} />

          <TouchableOpacity style={styles.settingRow} activeOpacity={0.7}>
            <ThemedView style={styles.settingLeft}>
              <IconSymbol
                name="envelope.fill"
                size={20}
                color={Colors[colorScheme ?? 'light'].icon}
              />
              <ThemedText style={styles.settingLabel}>Email</ThemedText>
            </ThemedView>
            <ThemedText style={styles.settingValue}>john.doe@example.com</ThemedText>
          </TouchableOpacity>
        </ThemedView>

        {/* Preferences Section */}
        <ThemedView style={styles.sectionHeader}>
          <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>
            Preferences
          </ThemedText>
        </ThemedView>
        <ThemedView
          style={[
            styles.card,
            {
              backgroundColor: Colors[colorScheme ?? 'light'].background,
              borderColor: Colors[colorScheme ?? 'light'].icon,
            },
          ]}
        >
          <TouchableOpacity style={styles.settingRow} activeOpacity={0.7}>
            <ThemedView style={styles.settingLeft}>
              <IconSymbol
                name="bell.fill"
                size={20}
                color={Colors[colorScheme ?? 'light'].icon}
              />
              <ThemedText style={styles.settingLabel}>Notifications</ThemedText>
            </ThemedView>
            <ThemedText style={styles.settingValue}>Enabled</ThemedText>
          </TouchableOpacity>

          <ThemedView style={styles.settingDivider} />

          <TouchableOpacity style={styles.settingRow} activeOpacity={0.7}>
            <ThemedView style={styles.settingLeft}>
              <IconSymbol
                name="moon.fill"
                size={20}
                color={Colors[colorScheme ?? 'light'].icon}
              />
              <ThemedText style={styles.settingLabel}>Theme</ThemedText>
            </ThemedView>
            <ThemedText style={styles.settingValue}>
              {colorScheme === 'dark' ? 'Dark' : 'Light'}
            </ThemedText>
          </TouchableOpacity>

          <ThemedView style={styles.settingDivider} />

          <TouchableOpacity style={styles.settingRow} activeOpacity={0.7}>
            <ThemedView style={styles.settingLeft}>
              <IconSymbol
                name="globe"
                size={20}
                color={Colors[colorScheme ?? 'light'].icon}
              />
              <ThemedText style={styles.settingLabel}>Language</ThemedText>
            </ThemedView>
            <ThemedText style={styles.settingValue}>English</ThemedText>
          </TouchableOpacity>
        </ThemedView>

        {/* Privacy Section */}
        <ThemedView style={styles.sectionHeader}>
          <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>
            Privacy
          </ThemedText>
        </ThemedView>
        <ThemedView
          style={[
            styles.card,
            {
              backgroundColor: Colors[colorScheme ?? 'light'].background,
              borderColor: Colors[colorScheme ?? 'light'].icon,
            },
          ]}
        >
          <TouchableOpacity style={styles.settingRow} activeOpacity={0.7}>
            <ThemedView style={styles.settingLeft}>
              <IconSymbol
                name="lock.fill"
                size={20}
                color={Colors[colorScheme ?? 'light'].icon}
              />
              <ThemedText style={styles.settingLabel}>Privacy Policy</ThemedText>
            </ThemedView>
            <IconSymbol
              name="chevron.right"
              size={16}
              color={Colors[colorScheme ?? 'light'].icon}
            />
          </TouchableOpacity>

          <ThemedView style={styles.settingDivider} />

          <TouchableOpacity style={styles.settingRow} activeOpacity={0.7}>
            <ThemedView style={styles.settingLeft}>
              <IconSymbol
                name="doc.text.fill"
                size={20}
                color={Colors[colorScheme ?? 'light'].icon}
              />
              <ThemedText style={styles.settingLabel}>Terms of Service</ThemedText>
            </ThemedView>
            <IconSymbol
              name="chevron.right"
              size={16}
              color={Colors[colorScheme ?? 'light'].icon}
            />
          </TouchableOpacity>
        </ThemedView>

        {/* About Section */}
        <ThemedView style={styles.sectionHeader}>
          <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>
            About
          </ThemedText>
        </ThemedView>
        <ThemedView
          style={[
            styles.card,
            {
              backgroundColor: Colors[colorScheme ?? 'light'].background,
              borderColor: Colors[colorScheme ?? 'light'].icon,
            },
          ]}
        >
          <ThemedText style={styles.aboutText}>
            Provenance - Track and evolve your beliefs over time through constructive critique
            and thoughtful revision.
          </ThemedText>
          <ThemedText style={styles.versionText}>Version 1.0.0</ThemedText>
        </ThemedView>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    paddingBottom: 32,
  },
  sectionHeader: {
    marginTop: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
  },
  card: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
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
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingLabel: {
    fontSize: 16,
  },
  settingValue: {
    fontSize: 14,
    opacity: 0.6,
  },
  settingDivider: {
    height: 1,
    opacity: 0.1,
    backgroundColor: '#8E8E93',
  },
  aboutText: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  versionText: {
    fontSize: 12,
    opacity: 0.5,
  },
});
