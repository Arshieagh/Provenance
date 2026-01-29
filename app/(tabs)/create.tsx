import React, { useState } from 'react';
import {
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Platform,
  ScrollView,
  KeyboardAvoidingView,
  Keyboard,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useBeliefs } from '@/contexts/BeliefsContext';
import { useToast } from '@/contexts/ToastContext';
import { useUser } from '@/contexts/UserContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { BeliefStatus } from '@/types';

export default function CreateScreen() {
  const router = useRouter();
  const { addBelief } = useBeliefs();
  const { currentUser } = useUser();
  const { showToast } = useToast();
  const colorScheme = useColorScheme();

  const [claim, setClaim] = useState('');
  const [scope, setScope] = useState('');
  const [confidence, setConfidence] = useState(50);
  const [groundsText, setGroundsText] = useState('');
  const [nonClaimsText, setNonClaimsText] = useState('');
  const [status, setStatus] = useState<BeliefStatus>('exploratory');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = () => {
    // Validation
    if (!claim.trim()) {
      showToast('Please enter a claim', 'error');
      return;
    }
    if (!scope.trim()) {
      showToast('Please enter the scope', 'error');
      return;
    }

    setIsSubmitting(true);
    Keyboard.dismiss();

    try {
      const grounds = groundsText
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line.length > 0);

      const nonClaims = nonClaimsText
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line.length > 0);

      addBelief({
        title: claim.trim().slice(0, 100), // Use first 100 chars of claim as title
        description: `Scope: ${scope}\n\nConfidence: ${confidence}%\n\nStatus: ${status}`,
        claim: claim.trim(),
        scope: scope.trim(),
        confidence,
        grounds: grounds.length > 0 ? grounds : undefined,
        non_claims: nonClaims.length > 0 ? nonClaims : undefined,
        status,
        author: currentUser.name,
      });

      showToast('Belief created successfully!', 'success');

      // Reset form
      setClaim('');
      setScope('');
      setConfidence(50);
      setGroundsText('');
      setNonClaimsText('');
      setStatus('exploratory');

      // Navigate to Home tab
      setTimeout(() => {
        router.push('/');
      }, 500);
    } catch (error) {
      showToast('Failed to create belief', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputBackgroundColor = colorScheme === 'dark' ? '#1C1C1E' : '#F2F2F7';
  const textColor = Colors[colorScheme ?? 'light'].text;
  const placeholderColor = colorScheme === 'dark' ? '#8E8E93' : '#C7C7CC';

  const STATUS_COLORS: Record<BeliefStatus, string> = {
    exploratory: '#3B82F6',
    provisional: '#F59E0B',
    core: '#10B981',
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ThemedView style={styles.container}>
        <ThemedView style={styles.header}>
          <ThemedText type="title">Create Belief</ThemedText>
          <ThemedText style={styles.subtitle}>
            Document a falsifiable claim with evidence
          </ThemedText>
        </ThemedView>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Claim */}
          <ThemedView style={styles.formGroup}>
            <ThemedText type="defaultSemiBold" style={styles.label}>
              Claim <ThemedText style={styles.required}>*</ThemedText>
            </ThemedText>
            <ThemedText style={styles.hint}>
              One falsifiable statement (what can be proven wrong?)
            </ThemedText>
            <TextInput
              style={[
                styles.textArea,
                { backgroundColor: inputBackgroundColor, color: textColor },
              ]}
              placeholder="e.g., 'Meditation for 20+ minutes daily reduces cortisol levels by 10-30%'"
              placeholderTextColor={placeholderColor}
              value={claim}
              onChangeText={setClaim}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              maxLength={500}
              editable={!isSubmitting}
            />
            <ThemedText style={styles.charCount}>{claim.length}/500</ThemedText>
          </ThemedView>

          {/* Scope */}
          <ThemedView style={styles.formGroup}>
            <ThemedText type="defaultSemiBold" style={styles.label}>
              Scope <ThemedText style={styles.required}>*</ThemedText>
            </ThemedText>
            <ThemedText style={styles.hint}>
              Where/when/who does this apply?
            </ThemedText>
            <TextInput
              style={[
                styles.input,
                { backgroundColor: inputBackgroundColor, color: textColor },
              ]}
              placeholder="e.g., 'Adults aged 25-65 in controlled studies'"
              placeholderTextColor={placeholderColor}
              value={scope}
              onChangeText={setScope}
              maxLength={200}
              editable={!isSubmitting}
            />
          </ThemedView>

          {/* Confidence Slider */}
          <ThemedView style={styles.formGroup}>
            <ThemedView style={styles.confidenceHeader}>
              <ThemedText type="defaultSemiBold" style={styles.label}>
                Confidence
              </ThemedText>
              <ThemedText type="title" style={styles.confidenceValue}>
                {confidence}%
              </ThemedText>
            </ThemedView>
            <ThemedText style={styles.hint}>
              How confident are you in this claim?
            </ThemedText>
            <Slider
              style={styles.slider}
              minimumValue={0}
              maximumValue={100}
              step={5}
              value={confidence}
              onValueChange={setConfidence}
              minimumTrackTintColor={Colors[colorScheme ?? 'light'].tint}
              maximumTrackTintColor={placeholderColor}
              disabled={isSubmitting}
            />
            <ThemedView style={styles.sliderLabels}>
              <ThemedText style={styles.sliderLabel}>Not confident</ThemedText>
              <ThemedText style={styles.sliderLabel}>Very confident</ThemedText>
            </ThemedView>
          </ThemedView>

          {/* Status */}
          <ThemedView style={styles.formGroup}>
            <ThemedText type="defaultSemiBold" style={styles.label}>
              Status
            </ThemedText>
            <ThemedText style={styles.hint}>
              How established is this belief?
            </ThemedText>
            <ThemedView style={styles.statusButtons}>
              {(['exploratory', 'provisional', 'core'] as BeliefStatus[]).map((s) => (
                <TouchableOpacity
                  key={s}
                  style={[
                    styles.statusButton,
                    {
                      backgroundColor:
                        status === s ? STATUS_COLORS[s] + '20' : inputBackgroundColor,
                      borderColor: status === s ? STATUS_COLORS[s] : 'transparent',
                      borderWidth: status === s ? 2 : 0,
                    },
                  ]}
                  onPress={() => setStatus(s)}
                  activeOpacity={0.7}
                  disabled={isSubmitting}
                >
                  <ThemedText
                    style={[
                      styles.statusButtonText,
                      status === s && { color: STATUS_COLORS[s], fontWeight: '600' },
                    ]}
                  >
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </ThemedText>
                </TouchableOpacity>
              ))}
            </ThemedView>
          </ThemedView>

          {/* Grounds */}
          <ThemedView style={styles.formGroup}>
            <ThemedText type="defaultSemiBold" style={styles.label}>
              Grounds (Optional)
            </ThemedText>
            <ThemedText style={styles.hint}>
              Supporting evidence - one link or reference per line
            </ThemedText>
            <TextInput
              style={[
                styles.textArea,
                { backgroundColor: inputBackgroundColor, color: textColor },
              ]}
              placeholder={'Example:\nhttps://pubmed.ncbi.nlm.nih.gov/12345\nSmith et al. 2020 - Journal of...\nMeta-analysis of 15 RCTs...'}
              placeholderTextColor={placeholderColor}
              value={groundsText}
              onChangeText={setGroundsText}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
              editable={!isSubmitting}
            />
          </ThemedView>

          {/* Non-Claims */}
          <ThemedView style={styles.formGroup}>
            <ThemedText type="defaultSemiBold" style={styles.label}>
              Non-Claims (Optional)
            </ThemedText>
            <ThemedText style={styles.hint}>
              Explicit exclusions - one per line
            </ThemedText>
            <TextInput
              style={[
                styles.textArea,
                { backgroundColor: inputBackgroundColor, color: textColor },
              ]}
              placeholder={'Example:\nDoes NOT claim meditation cures depression\nDoes NOT apply to children under 18\nDoes NOT claim causation, only correlation'}
              placeholderTextColor={placeholderColor}
              value={nonClaimsText}
              onChangeText={setNonClaimsText}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
              editable={!isSubmitting}
            />
          </ThemedView>

          <TouchableOpacity
            style={[
              styles.submitButton,
              {
                backgroundColor: Colors[colorScheme ?? 'light'].tint,
                opacity: isSubmitting ? 0.6 : 1,
              },
            ]}
            onPress={handleSubmit}
            disabled={isSubmitting}
            activeOpacity={0.8}
          >
            <ThemedText style={styles.submitButtonText}>
              {isSubmitting ? 'Creating...' : 'Create Belief'}
            </ThemedText>
          </TouchableOpacity>
        </ScrollView>
      </ThemedView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 16,
  },
  subtitle: {
    fontSize: 14,
    marginTop: 4,
    opacity: 0.6,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  formGroup: {
    marginBottom: 24,
  },
  label: {
    marginBottom: 4,
    fontSize: 16,
  },
  required: {
    color: '#EF4444',
  },
  hint: {
    fontSize: 12,
    opacity: 0.6,
    marginBottom: 8,
  },
  input: {
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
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
  textArea: {
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    minHeight: 100,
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
  charCount: {
    fontSize: 12,
    opacity: 0.5,
    marginTop: 4,
    textAlign: 'right',
  },
  confidenceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  confidenceValue: {
    fontSize: 24,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sliderLabel: {
    fontSize: 11,
    opacity: 0.5,
  },
  statusButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  statusButton: {
    flex: 1,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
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
  statusButtonText: {
    fontSize: 14,
  },
  submitButton: {
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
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
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
