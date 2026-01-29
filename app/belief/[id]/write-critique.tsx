import React, { useState, useMemo } from 'react';
import {
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Platform,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useUser } from '@/contexts/UserContext';
import { useToast } from '@/contexts/ToastContext';
import { Colors } from '@/constants/theme';
import { CritiqueType } from '@/types';
import { getBeliefById, createCritique } from '@/services/mockData';

// Sentence starters for each critique type
const SENTENCE_STARTERS: Record<CritiqueType, string> = {
  'factual-error': 'I notice that the claim about ',
  'logical-flaw': 'The reasoning here may have an issue with ',
  'alternative-perspective': 'Another way to consider this is ',
  'missing-context': 'This could benefit from additional context regarding ',
};

// Type labels
const TYPE_LABELS: Record<CritiqueType, string> = {
  'factual-error': 'Factual Error',
  'logical-flaw': 'Logical Flaw',
  'alternative-perspective': 'Alternative Perspective',
  'missing-context': 'Missing Context',
};

// Content moderation
function checkContentSafety(text: string): {
  blocked: boolean;
  reason?: string;
} {
  const lowerText = text.toLowerCase();

  // Hard blocks - slurs and threats
  const blockedPatterns = [
    /\b(idiot|stupid|dumb|moron|fool)\b/i,
    /\b(shut up|go away)\b/i,
    /\byou('re| are) (wrong|stupid|dumb|an idiot)\b/i,
  ];

  for (const pattern of blockedPatterns) {
    if (pattern.test(text)) {
      return {
        blocked: true,
        reason: 'This critique contains language that may be perceived as hostile or disrespectful.',
      };
    }
  }

  return { blocked: false };
}

function checkTone(text: string): {
  hasIssues: boolean;
  suggestions: string[];
} {
  const lowerText = text.toLowerCase();
  const suggestions: string[] = [];

  // Soft warnings - suggest rewrites
  if (/\b(obviously|clearly|anyone can see)\b/i.test(text)) {
    suggestions.push(
      'Consider removing absolute terms like "obviously" or "clearly" - they can feel dismissive.'
    );
  }

  if (/\b(completely wrong|totally incorrect|absolutely false)\b/i.test(text)) {
    suggestions.push(
      'Try "I disagree because..." or "The evidence suggests otherwise..." instead of absolute statements.'
    );
  }

  if (/\byou (don't understand|missed|failed to)\b/i.test(text)) {
    suggestions.push(
      'Focus on the argument rather than the person. Try "This argument..." instead of "You..."'
    );
  }

  if (/!{2,}/.test(text)) {
    suggestions.push('Multiple exclamation marks can come across as aggressive. One is enough!');
  }

  return {
    hasIssues: suggestions.length > 0,
    suggestions,
  };
}

export default function WriteCritiqueScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const { currentUser } = useUser();
  const { showToast } = useToast();

  const belief = getBeliefById(id || '');

  const [selectedType, setSelectedType] = useState<CritiqueType | null>(null);
  const [beliefSection, setBeliefSection] = useState('');
  const [content, setContent] = useState('');
  const [evidenceText, setEvidenceText] = useState('');
  const [showPreview, setShowPreview] = useState(false);

  const contentSafety = useMemo(() => checkContentSafety(content), [content]);
  const toneCheck = useMemo(() => checkTone(content), [content]);

  if (!belief) {
    return (
      <ThemedView style={styles.container}>
        <ThemedView style={styles.errorContainer}>
          <ThemedText type="subtitle">Belief not found</ThemedText>
        </ThemedView>
      </ThemedView>
    );
  }

  const handleTypeSelect = (type: CritiqueType) => {
    setSelectedType(type);
    if (!content || content === SENTENCE_STARTERS[selectedType!]) {
      setContent(SENTENCE_STARTERS[type]);
    }
  };

  const handleSubmit = () => {
    if (!selectedType) {
      showToast('Please select a critique type', 'error');
      return;
    }

    if (!content.trim() || content.trim() === SENTENCE_STARTERS[selectedType]) {
      showToast('Please write your critique', 'error');
      return;
    }

    if (contentSafety.blocked) {
      showToast(contentSafety.reason || 'Cannot submit this critique', 'error');
      return;
    }

    // Parse evidence
    const evidence = evidenceText
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    // Create critique
    createCritique({
      beliefId: belief.id,
      type: selectedType,
      content: content.trim(),
      author: currentUser.name,
      beliefSection: beliefSection.trim() || undefined,
      evidence: evidence.length > 0 ? evidence : undefined,
    });

    showToast('Critique submitted successfully', 'success');
    router.back();
  };

  const renderTypeSelector = () => (
    <ThemedView style={styles.section}>
      <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>
        Critique Type
      </ThemedText>
      <ThemedView style={styles.typeGrid}>
        {(Object.keys(TYPE_LABELS) as CritiqueType[]).map((type) => (
          <TouchableOpacity
            key={type}
            style={[
              styles.typeCard,
              selectedType === type && {
                borderColor: Colors[colorScheme ?? 'light'].tint,
                borderWidth: 2,
                backgroundColor: Colors[colorScheme ?? 'light'].tint + '20',
              },
              {
                backgroundColor:
                  selectedType === type
                    ? Colors[colorScheme ?? 'light'].tint + '20'
                    : Colors[colorScheme ?? 'light'].background,
                borderColor:
                  selectedType === type
                    ? Colors[colorScheme ?? 'light'].tint
                    : Colors[colorScheme ?? 'light'].icon,
              },
            ]}
            onPress={() => handleTypeSelect(type)}
            activeOpacity={0.7}
          >
            <ThemedText
              style={[
                styles.typeLabel,
                selectedType === type && {
                  color: Colors[colorScheme ?? 'light'].tint,
                  fontWeight: '600',
                },
              ]}
            >
              {TYPE_LABELS[type]}
            </ThemedText>
          </TouchableOpacity>
        ))}
      </ThemedView>
    </ThemedView>
  );

  const renderPreview = () => {
    if (!showPreview) return null;

    return (
      <ThemedView style={styles.previewContainer}>
        <ThemedView style={styles.previewHeader}>
          <ThemedText type="defaultSemiBold" style={styles.previewTitle}>
            Preview
          </ThemedText>
          <TouchableOpacity onPress={() => setShowPreview(false)}>
            <IconSymbol
              name="xmark.circle.fill"
              size={20}
              color={Colors[colorScheme ?? 'light'].icon}
            />
          </TouchableOpacity>
        </ThemedView>
        <ThemedView
          style={[
            styles.previewCard,
            {
              backgroundColor: Colors[colorScheme ?? 'light'].background,
              borderColor: Colors[colorScheme ?? 'light'].icon,
            },
          ]}
        >
          {selectedType && (
            <ThemedView style={styles.previewTypeBadge}>
              <ThemedText style={styles.previewTypeText}>{TYPE_LABELS[selectedType]}</ThemedText>
            </ThemedView>
          )}
          <ThemedText style={styles.previewContent}>{content}</ThemedText>
          {beliefSection && (
            <ThemedText style={styles.previewSection}>
              Re: "{beliefSection}"
            </ThemedText>
          )}
          <ThemedText style={styles.previewAuthor}>by {currentUser.name}</ThemedText>
        </ThemedView>

        {toneCheck.hasIssues && (
          <ThemedView style={styles.warningBox}>
            <ThemedView style={styles.warningHeader}>
              <IconSymbol
                name="exclamationmark.triangle"
                size={16}
                color="#F59E0B"
              />
              <ThemedText style={styles.warningTitle}>Tone Suggestions</ThemedText>
            </ThemedView>
            {toneCheck.suggestions.map((suggestion, idx) => (
              <ThemedText key={idx} style={styles.warningSuggestion}>
                • {suggestion}
              </ThemedText>
            ))}
          </ThemedView>
        )}
      </ThemedView>
    );
  };

  const inputBackgroundColor = colorScheme === 'dark' ? '#1C1C1E' : '#F2F2F7';
  const textColor = Colors[colorScheme ?? 'light'].text;
  const placeholderColor = colorScheme === 'dark' ? '#8E8E93' : '#C7C7CC';

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Belief context */}
        <ThemedView
          style={[
            styles.contextCard,
            {
              backgroundColor: Colors[colorScheme ?? 'light'].background,
              borderColor: Colors[colorScheme ?? 'light'].icon,
            },
          ]}
        >
          <ThemedText type="subtitle" numberOfLines={2}>
            {belief.title}
          </ThemedText>
          <ThemedText style={styles.contextAuthor}>by {belief.author}</ThemedText>
        </ThemedView>

        {/* Type selector */}
        {renderTypeSelector()}

        {/* Belief section */}
        <ThemedView style={styles.section}>
          <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>
            What part are you critiquing? (Optional)
          </ThemedText>
          <TextInput
            style={[
              styles.input,
              { backgroundColor: inputBackgroundColor, color: textColor },
            ]}
            placeholder="e.g., 'the claim about emergence' or 'the conclusion'"
            placeholderTextColor={placeholderColor}
            value={beliefSection}
            onChangeText={setBeliefSection}
            maxLength={200}
          />
        </ThemedView>

        {/* Content */}
        <ThemedView style={styles.section}>
          <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>
            Your Critique
          </ThemedText>
          <TextInput
            style={[
              styles.textArea,
              { backgroundColor: inputBackgroundColor, color: textColor },
            ]}
            placeholder={
              selectedType
                ? `Start with: "${SENTENCE_STARTERS[selectedType]}"`
                : 'Select a critique type first'
            }
            placeholderTextColor={placeholderColor}
            value={content}
            onChangeText={setContent}
            multiline
            numberOfLines={8}
            textAlignVertical="top"
            maxLength={2000}
            editable={!!selectedType}
          />
          <ThemedText style={styles.hint}>
            {content.length}/2000 characters
          </ThemedText>
        </ThemedView>

        {/* Evidence links */}
        <ThemedView style={styles.section}>
          <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>
            Supporting Evidence (Optional)
          </ThemedText>
          <TextInput
            style={[
              styles.textArea,
              { backgroundColor: inputBackgroundColor, color: textColor },
            ]}
            placeholder="Add links or references, one per line"
            placeholderTextColor={placeholderColor}
            value={evidenceText}
            onChangeText={setEvidenceText}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </ThemedView>

        {/* Preview */}
        {renderPreview()}

        {/* Error message */}
        {contentSafety.blocked && (
          <ThemedView style={styles.errorBox}>
            <IconSymbol
              name="exclamationmark.circle"
              size={20}
              color="#EF4444"
            />
            <ThemedText style={styles.errorText}>{contentSafety.reason}</ThemedText>
          </ThemedView>
        )}

        {/* Actions */}
        <ThemedView style={styles.actionsContainer}>
          <TouchableOpacity
            style={[
              styles.previewButton,
              {
                borderColor: Colors[colorScheme ?? 'light'].tint,
              },
            ]}
            onPress={() => setShowPreview(!showPreview)}
            activeOpacity={0.8}
          >
            <IconSymbol
              name="eye"
              size={20}
              color={Colors[colorScheme ?? 'light'].tint}
            />
            <ThemedText
              style={[
                styles.previewButtonText,
                { color: Colors[colorScheme ?? 'light'].tint },
              ]}
            >
              {showPreview ? 'Hide' : 'Preview'}
            </ThemedText>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.submitButton,
              {
                backgroundColor: Colors[colorScheme ?? 'light'].tint,
                opacity: contentSafety.blocked ? 0.5 : 1,
              },
            ]}
            onPress={handleSubmit}
            activeOpacity={0.8}
            disabled={contentSafety.blocked}
          >
            <ThemedText style={styles.submitButtonText}>Submit Critique</ThemedText>
          </TouchableOpacity>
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
    padding: 16,
    paddingBottom: 32,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contextCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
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
  contextAuthor: {
    fontSize: 13,
    opacity: 0.7,
    marginTop: 4,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    marginBottom: 12,
  },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  typeCard: {
    flex: 1,
    minWidth: '45%',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  typeLabel: {
    fontSize: 14,
    textAlign: 'center',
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
  previewContainer: {
    marginBottom: 24,
  },
  previewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  previewTitle: {
    fontSize: 16,
  },
  previewCard: {
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    gap: 12,
  },
  previewTypeBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  previewTypeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#3B82F6',
  },
  previewContent: {
    fontSize: 15,
    lineHeight: 22,
  },
  previewSection: {
    fontSize: 13,
    opacity: 0.7,
    fontStyle: 'italic',
  },
  previewAuthor: {
    fontSize: 13,
    opacity: 0.7,
  },
  warningBox: {
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
  },
  warningHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  warningTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F59E0B',
  },
  warningSuggestion: {
    fontSize: 13,
    color: '#F59E0B',
    lineHeight: 20,
    marginTop: 4,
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
  actionsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  previewButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
  },
  previewButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  submitButton: {
    flex: 1,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
