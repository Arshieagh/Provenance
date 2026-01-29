import React, { useState, useMemo, useEffect } from 'react';
import {
  Modal,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { Belief, Critique } from '@/types';

interface ReviseBeliefModalProps {
  visible: boolean;
  belief: Belief;
  critiques: Critique[];
  onClose: () => void;
  onSave: (updates: {
    title: string;
    description: string;
    evidence?: string[];
    addressedCritiques: string[];
    changeSummary: string;
  }) => void;
}

export function ReviseBeliefModal({
  visible,
  belief,
  critiques,
  onClose,
  onSave,
}: ReviseBeliefModalProps) {
  const colorScheme = useColorScheme();
  const [title, setTitle] = useState(belief.title);
  const [description, setDescription] = useState(belief.description);
  const [evidenceText, setEvidenceText] = useState(belief.evidence?.join('\n') || '');
  const [selectedCritiques, setSelectedCritiques] = useState<Set<string>>(new Set());
  const [changeSummary, setChangeSummary] = useState('');
  const [error, setError] = useState('');

  // Reset form when belief changes or modal opens
  useEffect(() => {
    if (visible) {
      setTitle(belief.title);
      setDescription(belief.description);
      setEvidenceText(belief.evidence?.join('\n') || '');
      setSelectedCritiques(new Set());
      setChangeSummary('');
      setError('');
    }
  }, [visible, belief]);

  // Filter unaddressed critiques
  const unaddressedCritiques = useMemo(() => {
    return critiques.filter((c) => !c.addressedBy);
  }, [critiques]);

  // Detect if content actually changed
  const hasContentChanged = useMemo(() => {
    const evidenceLines = evidenceText
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    const titleChanged = title.trim() !== belief.title;
    const descriptionChanged = description.trim() !== belief.description;

    const originalEvidence = (belief.evidence || []).join('\n');
    const newEvidence = evidenceLines.join('\n');
    const evidenceChanged = newEvidence !== originalEvidence;

    return titleChanged || descriptionChanged || evidenceChanged;
  }, [title, description, evidenceText, belief]);

  const toggleCritique = (critiqueId: string) => {
    setSelectedCritiques((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(critiqueId)) {
        newSet.delete(critiqueId);
      } else {
        newSet.add(critiqueId);
      }
      return newSet;
    });
  };

  const handleSave = () => {
    // Validate change summary is provided
    if (!changeSummary.trim()) {
      setError('Please provide a summary of what changed and why.');
      return;
    }

    // If critiques exist and were selected, validate content changed
    if (selectedCritiques.size > 0 && !hasContentChanged) {
      setError(
        'You selected critiques to address, but no meaningful changes were detected. Please make changes to the belief content.'
      );
      return;
    }

    // If critiques exist but none selected, require explanation
    if (unaddressedCritiques.length > 0 && selectedCritiques.size === 0) {
      setError(
        'There are unaddressed critiques. Please select which ones this revision addresses, or explain why this is an independent update in the change summary.'
      );
      return;
    }

    const evidence = evidenceText
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    onSave({
      title: title.trim(),
      description: description.trim(),
      evidence: evidence.length > 0 ? evidence : undefined,
      addressedCritiques: Array.from(selectedCritiques),
      changeSummary: changeSummary.trim(),
    });
  };

  const inputBackgroundColor = colorScheme === 'dark' ? '#1C1C1E' : '#F2F2F7';
  const textColor = Colors[colorScheme ?? 'light'].text;
  const placeholderColor = colorScheme === 'dark' ? '#8E8E93' : '#C7C7CC';

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ThemedView style={styles.container}>
          <ThemedView style={styles.header}>
            <ThemedText type="title">Revise Belief</ThemedText>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <ThemedText style={styles.closeButtonText}>Cancel</ThemedText>
            </TouchableOpacity>
          </ThemedView>

          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
          >
            {/* Critique selection */}
            {unaddressedCritiques.length > 0 && (
              <ThemedView style={styles.formGroup}>
                <ThemedText type="defaultSemiBold" style={styles.label}>
                  Which critiques does this revision address?
                </ThemedText>
                <ThemedText style={styles.hint}>
                  Select the critiques you're responding to (required if critiques exist)
                </ThemedText>

                {unaddressedCritiques.map((critique) => (
                  <TouchableOpacity
                    key={critique.id}
                    style={[
                      styles.critiqueItem,
                      {
                        backgroundColor: inputBackgroundColor,
                        borderColor: selectedCritiques.has(critique.id)
                          ? Colors[colorScheme ?? 'light'].tint
                          : Colors[colorScheme ?? 'light'].icon,
                        borderWidth: selectedCritiques.has(critique.id) ? 2 : 1,
                      },
                    ]}
                    onPress={() => toggleCritique(critique.id)}
                    activeOpacity={0.7}
                  >
                    <ThemedView style={styles.critiqueHeader}>
                      <IconSymbol
                        name={selectedCritiques.has(critique.id) ? 'checkmark.circle.fill' : 'circle'}
                        size={20}
                        color={
                          selectedCritiques.has(critique.id)
                            ? Colors[colorScheme ?? 'light'].tint
                            : Colors[colorScheme ?? 'light'].icon
                        }
                      />
                      <ThemedText style={styles.critiqueAuthor}>by {critique.author}</ThemedText>
                    </ThemedView>
                    <ThemedText style={styles.critiqueContent} numberOfLines={3}>
                      {critique.content}
                    </ThemedText>
                  </TouchableOpacity>
                ))}
              </ThemedView>
            )}

            {/* Title */}
            <ThemedView style={styles.formGroup}>
              <ThemedText type="defaultSemiBold" style={styles.label}>
                Title
              </ThemedText>
              <TextInput
                style={[
                  styles.input,
                  { backgroundColor: inputBackgroundColor, color: textColor },
                ]}
                placeholder="Belief title"
                placeholderTextColor={placeholderColor}
                value={title}
                onChangeText={setTitle}
                maxLength={200}
              />
            </ThemedView>

            {/* Description */}
            <ThemedView style={styles.formGroup}>
              <ThemedText type="defaultSemiBold" style={styles.label}>
                Description
              </ThemedText>
              <TextInput
                style={[
                  styles.textArea,
                  { backgroundColor: inputBackgroundColor, color: textColor },
                ]}
                placeholder="Explain your belief..."
                placeholderTextColor={placeholderColor}
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={6}
                textAlignVertical="top"
                maxLength={2000}
              />
            </ThemedView>

            {/* Evidence */}
            <ThemedView style={styles.formGroup}>
              <ThemedText type="defaultSemiBold" style={styles.label}>
                Evidence (one per line)
              </ThemedText>
              <TextInput
                style={[
                  styles.textArea,
                  { backgroundColor: inputBackgroundColor, color: textColor },
                ]}
                placeholder="Supporting evidence or sources..."
                placeholderTextColor={placeholderColor}
                value={evidenceText}
                onChangeText={setEvidenceText}
                multiline
                numberOfLines={6}
                textAlignVertical="top"
              />
              <ThemedText style={styles.hint}>
                Enter each piece of evidence on a new line
              </ThemedText>
            </ThemedView>

            {/* Change Summary */}
            <ThemedView style={styles.formGroup}>
              <ThemedText type="defaultSemiBold" style={styles.label}>
                Change Summary (Required)
              </ThemedText>
              <TextInput
                style={[
                  styles.textArea,
                  { backgroundColor: inputBackgroundColor, color: textColor },
                ]}
                placeholder="Explain what changed and why (e.g., 'Clarified the distinction between...' or 'Added evidence from...')"
                placeholderTextColor={placeholderColor}
                value={changeSummary}
                onChangeText={setChangeSummary}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                maxLength={500}
              />
              <ThemedText style={styles.hint}>
                This will appear in the version history ({changeSummary.length}/500)
              </ThemedText>
            </ThemedView>

            {/* Change Detection Indicator */}
            {hasContentChanged && (
              <ThemedView style={styles.changeIndicator}>
                <IconSymbol
                  name="checkmark.circle"
                  size={16}
                  color="#10B981"
                />
                <ThemedText style={styles.changeText}>
                  Changes detected in belief content
                </ThemedText>
              </ThemedView>
            )}

            {/* Error Message */}
            {error && (
              <ThemedView style={styles.errorBox}>
                <IconSymbol name="exclamationmark.circle" size={20} color="#EF4444" />
                <ThemedText style={styles.errorText}>{error}</ThemedText>
              </ThemedView>
            )}

            {/* Save Button */}
            <TouchableOpacity
              style={[
                styles.saveButton,
                { backgroundColor: Colors[colorScheme ?? 'light'].tint },
              ]}
              onPress={handleSave}
              activeOpacity={0.8}
            >
              <ThemedText style={styles.saveButtonText}>
                Save Revision (v{belief.version + 1})
              </ThemedText>
            </TouchableOpacity>
          </ScrollView>
        </ThemedView>
      </KeyboardAvoidingView>
    </Modal>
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
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(142, 142, 147, 0.2)',
  },
  closeButton: {
    padding: 4,
  },
  closeButtonText: {
    fontSize: 16,
    color: '#007AFF',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  formGroup: {
    marginBottom: 24,
  },
  label: {
    marginBottom: 8,
    fontSize: 16,
  },
  input: {
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
  },
  textArea: {
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    minHeight: 120,
  },
  hint: {
    fontSize: 12,
    opacity: 0.6,
    marginTop: 4,
  },
  critiqueItem: {
    borderRadius: 12,
    padding: 12,
    marginTop: 8,
  },
  critiqueHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  critiqueAuthor: {
    fontSize: 13,
    opacity: 0.7,
  },
  critiqueContent: {
    fontSize: 14,
    lineHeight: 20,
  },
  changeIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  changeText: {
    fontSize: 13,
    color: '#10B981',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    color: '#EF4444',
    lineHeight: 18,
  },
  saveButton: {
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
