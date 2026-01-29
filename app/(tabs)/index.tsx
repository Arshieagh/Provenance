import React, { useState, useMemo } from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  Platform,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useBeliefs } from '@/contexts/BeliefsContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { Belief, BeliefStatus, RevisionHistory } from '@/types';
import { getCritiquesForBelief, getRevisionHistory } from '@/services/mockData';
import { scheduleOnRN } from 'react-native-worklets';

const { width, height } = Dimensions.get('window');
const CARD_HEIGHT = height * 0.5;
const SWIPE_THRESHOLD = 80;

interface BeliefVersion {
  belief: Belief;
  version: number;
  isHistorical: boolean;
  historyEntry?: RevisionHistory;
}

export default function HomeScreen() {
  const router = useRouter();
  const { beliefs } = useBeliefs();
  const colorScheme = useColorScheme();
  const [currentBeliefIndex, setCurrentBeliefIndex] = useState(0);
  const [currentVersionIndex, setCurrentVersionIndex] = useState(0);

  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);

  const currentBelief = beliefs[currentBeliefIndex];

  // Get version history for current belief
  const versions = useMemo<BeliefVersion[]>(() => {
    if (!currentBelief) return [];

    const history = getRevisionHistory(currentBelief.id);
    const versionList: BeliefVersion[] = [
      {
        belief: currentBelief,
        version: currentBelief.version,
        isHistorical: false,
      },
    ];

    // Add historical versions (sorted newest to oldest)
    history
      .sort((a, b) => b.version - a.version)
      .forEach((historyEntry) => {
        if (historyEntry.version < currentBelief.version) {
          versionList.push({
            belief: currentBelief,
            version: historyEntry.version,
            isHistorical: true,
            historyEntry,
          });
        }
      });

    return versionList;
  }, [currentBelief]);

  const currentVersion = versions[currentVersionIndex];

  const handleBeliefPress = (id: string) => {
    router.push(`/belief/${id}` as any);
  };

  const STATUS_COLORS: Record<BeliefStatus, string> = {
    exploratory: '#3B82F6',
    provisional: '#F59E0B',
    core: '#10B981',
  };

  const navigateHorizontal = (direction: 'left' | 'right') => {
    if (direction === 'right' && currentBeliefIndex < beliefs.length - 1) {
      setCurrentBeliefIndex((prev) => prev + 1);
      setCurrentVersionIndex(0); // Reset to current version
    } else if (direction === 'left' && currentBeliefIndex > 0) {
      setCurrentBeliefIndex((prev) => prev - 1);
      setCurrentVersionIndex(0); // Reset to current version
    }
  };

  const navigateVertical = (direction: 'up' | 'down') => {
    if (direction === 'down' && currentVersionIndex < versions.length - 1) {
      setCurrentVersionIndex((prev) => prev + 1);
    } else if (direction === 'up' && currentVersionIndex > 0) {
      setCurrentVersionIndex((prev) => prev - 1);
    }
  };

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      translateX.value = event.translationX;
      translateY.value = event.translationY;
    })
    .onEnd((event) => {
      const { translationX, translationY, velocityX, velocityY } = event;

      // Determine if gesture is more horizontal or vertical
      const isHorizontal = Math.abs(translationX) > Math.abs(translationY);

      if (isHorizontal) {
        // Horizontal swipe - change belief
        if (Math.abs(translationX) > SWIPE_THRESHOLD || Math.abs(velocityX) > 500) {
          if (translationX > 0) {
            scheduleOnRN(navigateHorizontal,'left');
          } else {
            scheduleOnRN(navigateHorizontal,'right');
          }
        }
      } else {
        // Vertical swipe - change version
        if (Math.abs(translationY) > SWIPE_THRESHOLD || Math.abs(velocityY) > 500) {
          if (translationY > 0) {
            scheduleOnRN(navigateVertical,'up');
          } else {
            scheduleOnRN(navigateVertical,'down');
          }
        }
      }

      // Reset position
      translateX.value = withSpring(0);
      translateY.value = withSpring(0);
    });

  const animatedCardStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotate: `${translateX.value / 20}deg` },
      ],
    };
  });

  const renderCard = () => {
    if (!currentVersion) return null;

    const critiqueCount = getCritiquesForBelief(currentVersion.belief.id).length;

    return (
      <GestureDetector gesture={panGesture}>
        <Animated.View style={[animatedCardStyle]}>
          <TouchableOpacity
            style={[
              styles.card,
              {
                backgroundColor: Colors[colorScheme ?? 'light'].background,
                borderColor: Colors[colorScheme ?? 'light'].icon,
              },
            ]}
            onPress={() => handleBeliefPress(currentVersion.belief.id)}
            activeOpacity={0.9}
          >
            {/* Status Badge */}
            <ThemedView
              style={[
                styles.statusBadge,
                { backgroundColor: STATUS_COLORS[currentVersion.belief.status] + '20' },
              ]}
            >
              <ThemedText
                style={[
                  styles.statusText,
                  { color: STATUS_COLORS[currentVersion.belief.status] },
                ]}
              >
                {currentVersion.belief.status.toUpperCase()}
              </ThemedText>
            </ThemedView>

            {/* Version Badge */}
            <ThemedView
              style={[
                styles.versionBadge,
                currentVersion.isHistorical && {
                  backgroundColor: '#F59E0B' + '30',
                },
              ]}
            >
              <ThemedText
                style={[
                  styles.versionText,
                  currentVersion.isHistorical && { color: '#F59E0B', fontWeight: '700' },
                ]}
              >
                v{currentVersion.version}
                {currentVersion.isHistorical && ' (Historical)'}
              </ThemedText>
            </ThemedView>

            {/* Card Content */}
            <ThemedView style={styles.cardContent}>
              <ThemedText type="title" style={styles.cardTitle} numberOfLines={3}>
                {currentVersion.belief.title}
              </ThemedText>
              <ThemedText style={styles.cardAuthor}>
                by {currentVersion.belief.author}
              </ThemedText>

              {currentVersion.isHistorical && currentVersion.historyEntry ? (
                <>
                  <ThemedView style={styles.historicalBanner}>
                    <IconSymbol
                      name="clock.fill"
                      size={14}
                      color="#F59E0B"
                      style={{ marginRight: 6 }}
                    />
                    <ThemedText style={styles.historicalText}>
                      Version {currentVersion.version} •{' '}
                      {currentVersion.historyEntry.timestamp.toLocaleDateString()}
                    </ThemedText>
                  </ThemedView>
                  <ThemedText style={styles.cardClaim} numberOfLines={6}>
                    {currentVersion.historyEntry.changes}
                  </ThemedText>
                </>
              ) : (
                <ThemedText style={styles.cardClaim} numberOfLines={5}>
                  {currentVersion.belief.claim}
                </ThemedText>
              )}
            </ThemedView>

            {/* Card Footer */}
            <ThemedView style={styles.cardFooter}>
              <ThemedView style={styles.footerItem}>
                <IconSymbol
                  name="bubble.left.fill"
                  size={16}
                  color={Colors[colorScheme ?? 'light'].icon}
                />
                <ThemedText style={styles.footerText}>
                  {critiqueCount} {critiqueCount === 1 ? 'critique' : 'critiques'}
                </ThemedText>
              </ThemedView>
              <ThemedView style={styles.footerItem}>
                <IconSymbol
                  name="chart.bar.fill"
                  size={16}
                  color={Colors[colorScheme ?? 'light'].icon}
                />
                <ThemedText style={styles.footerText}>
                  {currentVersion.belief.confidence}%
                </ThemedText>
              </ThemedView>
            </ThemedView>
          </TouchableOpacity>
        </Animated.View>
      </GestureDetector>
    );
  };

  const renderEmpty = () => (
    <ThemedView style={styles.emptyContainer}>
      <IconSymbol
        name="doc.text"
        size={64}
        color={Colors[colorScheme ?? 'light'].icon}
        style={styles.emptyIcon}
      />
      <ThemedText type="subtitle" style={styles.emptyTitle}>
        No Beliefs Yet
      </ThemedText>
      <ThemedText style={styles.emptyText}>
        Create your first belief by tapping the Create tab below.
      </ThemedText>
    </ThemedView>
  );

  if (beliefs.length === 0) {
    return (
      <ThemedView style={styles.container}>
        <ThemedView style={styles.header}>
          <ThemedText type="title">Beliefs</ThemedText>
          <ThemedText style={styles.subtitle}>0 beliefs</ThemedText>
        </ThemedView>
        {renderEmpty()}
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      {/* Header */}
      <ThemedView style={styles.header}>
        <ThemedText type="title">Beliefs</ThemedText>
        <ThemedText style={styles.subtitle}>
          Belief {currentBeliefIndex + 1} of {beliefs.length}
          {versions.length > 1 && ` • Version ${currentVersion?.version}`}
        </ThemedText>
      </ThemedView>

      {/* Card Deck */}
      <ThemedView style={styles.deckContainer}>{renderCard()}</ThemedView>

      {/* Navigation Controls */}
      <ThemedView style={styles.controls}>
        <ThemedView style={styles.horizontalControls}>
          <TouchableOpacity
            style={[
              styles.controlButton,
              {
                backgroundColor: Colors[colorScheme ?? 'light'].background,
                borderColor: Colors[colorScheme ?? 'light'].icon,
              },
            ]}
            onPress={() => navigateHorizontal('left')}
            disabled={currentBeliefIndex === 0}
          >
            <IconSymbol
              name="chevron.left"
              size={24}
              color={
                currentBeliefIndex === 0
                  ? Colors[colorScheme ?? 'light'].icon + '40'
                  : Colors[colorScheme ?? 'light'].icon
              }
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.controlButton,
              styles.viewButton,
              { backgroundColor: Colors[colorScheme ?? 'light'].tint },
            ]}
            onPress={() => currentBelief && handleBeliefPress(currentBelief.id)}
          >
            <ThemedText style={styles.viewButtonText}>View Details</ThemedText>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.controlButton,
              {
                backgroundColor: Colors[colorScheme ?? 'light'].background,
                borderColor: Colors[colorScheme ?? 'light'].icon,
              },
            ]}
            onPress={() => navigateHorizontal('right')}
            disabled={currentBeliefIndex >= beliefs.length - 1}
          >
            <IconSymbol
              name="chevron.right"
              size={24}
              color={
                currentBeliefIndex >= beliefs.length - 1
                  ? Colors[colorScheme ?? 'light'].icon + '40'
                  : Colors[colorScheme ?? 'light'].icon
              }
            />
          </TouchableOpacity>
        </ThemedView>

        {/* Version Controls */}
        {versions.length > 1 && (
          <ThemedView style={styles.versionControls}>
            <TouchableOpacity
              style={[
                styles.versionButton,
                {
                  backgroundColor: Colors[colorScheme ?? 'light'].background,
                  borderColor: Colors[colorScheme ?? 'light'].icon,
                },
              ]}
              onPress={() => navigateVertical('up')}
              disabled={currentVersionIndex === 0}
            >
              <IconSymbol
                name="chevron.up"
                size={20}
                color={
                  currentVersionIndex === 0
                    ? Colors[colorScheme ?? 'light'].icon + '40'
                    : Colors[colorScheme ?? 'light'].icon
                }
              />
              <ThemedText style={styles.versionButtonText}>Newer</ThemedText>
            </TouchableOpacity>

            <ThemedText style={styles.versionIndicator}>
              {currentVersionIndex === 0 ? 'Current' : `v${currentVersion?.version}`}
            </ThemedText>

            <TouchableOpacity
              style={[
                styles.versionButton,
                {
                  backgroundColor: Colors[colorScheme ?? 'light'].background,
                  borderColor: Colors[colorScheme ?? 'light'].icon,
                },
              ]}
              onPress={() => navigateVertical('down')}
              disabled={currentVersionIndex >= versions.length - 1}
            >
              <IconSymbol
                name="chevron.down"
                size={20}
                color={
                  currentVersionIndex >= versions.length - 1
                    ? Colors[colorScheme ?? 'light'].icon + '40'
                    : Colors[colorScheme ?? 'light'].icon
                }
              />
              <ThemedText style={styles.versionButtonText}>Older</ThemedText>
            </TouchableOpacity>
          </ThemedView>
        )}
      </ThemedView>

      {/* Details Panel */}
      {currentVersion && (
        <ThemedView style={styles.detailsPanel}>
          <ThemedView style={styles.detailsHeader}>
            <ThemedText type="defaultSemiBold" style={styles.detailsTitle}>
              Details
            </ThemedText>
          </ThemedView>

          <ThemedView style={styles.detailsContent}>
            {/* Scope */}
            <ThemedView style={styles.detailRow}>
              <ThemedText style={styles.detailLabel}>Scope:</ThemedText>
              <ThemedText style={styles.detailValue} numberOfLines={2}>
                {currentVersion.belief.scope}
              </ThemedText>
            </ThemedView>

            {/* Confidence */}
            <ThemedView style={styles.detailRow}>
              <ThemedText style={styles.detailLabel}>Confidence:</ThemedText>
              <ThemedView style={styles.confidenceBar}>
                <ThemedView
                  style={[
                    styles.confidenceFill,
                    {
                      width: `${currentVersion.belief.confidence}%`,
                      backgroundColor: STATUS_COLORS[currentVersion.belief.status],
                    },
                  ]}
                />
              </ThemedView>
              <ThemedText style={styles.confidenceText}>
                {currentVersion.belief.confidence}%
              </ThemedText>
            </ThemedView>

            {/* Version Info */}
            {currentVersion.isHistorical && currentVersion.historyEntry && (
              <ThemedView style={styles.detailRow}>
                <ThemedText style={styles.detailLabel}>Revision:</ThemedText>
                <ThemedText style={styles.detailValue} numberOfLines={2}>
                  {currentVersion.historyEntry.timestamp.toLocaleDateString()} by{' '}
                  {currentVersion.historyEntry.author}
                </ThemedText>
              </ThemedView>
            )}

            {/* Dates */}
            <ThemedView style={styles.detailRow}>
              <ThemedText style={styles.detailLabel}>Created:</ThemedText>
              <ThemedText style={styles.detailValue}>
                {currentVersion.belief.createdAt.toLocaleDateString()}
              </ThemedText>
            </ThemedView>

            {currentVersion.belief.updatedAt.getTime() !==
              currentVersion.belief.createdAt.getTime() && (
              <ThemedView style={styles.detailRow}>
                <ThemedText style={styles.detailLabel}>Updated:</ThemedText>
                <ThemedText style={styles.detailValue}>
                  {currentVersion.belief.updatedAt.toLocaleDateString()}
                </ThemedText>
              </ThemedView>
            )}
          </ThemedView>
        </ThemedView>
      )}
    </ThemedView>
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
  deckContainer: {
    height: CARD_HEIGHT,
    marginTop: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    width: width - 32,
    height: CARD_HEIGHT - 40,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  statusBadge: {
    position: 'absolute',
    top: 20,
    left: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  versionBadge: {
    position: 'absolute',
    top: 20,
    right: 20,
    backgroundColor: 'rgba(142, 142, 147, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  versionText: {
    fontSize: 12,
    fontWeight: '600',
    opacity: 0.7,
  },
  cardContent: {
    marginTop: 50,
    flex: 1,
  },
  cardTitle: {
    fontSize: 24,
    marginBottom: 8,
    lineHeight: 30,
  },
  cardAuthor: {
    fontSize: 14,
    opacity: 0.6,
    marginBottom: 16,
  },
  historicalBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F59E0B' + '20',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 12,
  },
  historicalText: {
    fontSize: 13,
    color: '#F59E0B',
    fontWeight: '600',
  },
  cardClaim: {
    fontSize: 16,
    lineHeight: 24,
    opacity: 0.9,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(142, 142, 147, 0.2)',
  },
  footerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  footerText: {
    fontSize: 13,
    opacity: 0.7,
  },
  controls: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  horizontalControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  controlButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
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
  viewButton: {
    width: 'auto',
    paddingHorizontal: 24,
    borderWidth: 0,
  },
  viewButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  versionControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  versionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  versionButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  versionIndicator: {
    fontSize: 13,
    fontWeight: '700',
    opacity: 0.6,
    minWidth: 60,
    textAlign: 'center',
  },
  detailsPanel: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
  },
  detailsHeader: {
    marginBottom: 12,
  },
  detailsTitle: {
    fontSize: 18,
  },
  detailsContent: {
    gap: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: '600',
    minWidth: 80,
  },
  detailValue: {
    fontSize: 14,
    opacity: 0.7,
    flex: 1,
  },
  confidenceBar: {
    flex: 1,
    height: 8,
    backgroundColor: 'rgba(142, 142, 147, 0.2)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  confidenceFill: {
    height: '100%',
    borderRadius: 4,
  },
  confidenceText: {
    fontSize: 14,
    fontWeight: '600',
    minWidth: 45,
    textAlign: 'right',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
