import React, { useState, useMemo } from 'react';
import {
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  FlatList,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { TabView, SceneMap, TabBar } from 'react-native-tab-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useBeliefs } from '@/contexts/BeliefsContext';
import { useUser } from '@/contexts/UserContext';
import { useToast } from '@/contexts/ToastContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { CritiqueType, Critique, RevisionHistory } from '@/types';
import {
  getBeliefById,
  getCritiquesForBelief,
  getRevisionHistory,
  isBeliefOwner,
  getDiffSummary,
} from '@/services/mockData';
import { ReviseBeliefModal } from '@/components/ReviseBeliefModal';
import { CritiqueTypeFilter } from '@/components/CritiqueTypeFilter';
import { DiffSummary } from '@/components/DiffSummary';

export default function BeliefDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { beliefs, reviseBelief } = useBeliefs();
  const { currentUser } = useUser();
  const { showToast } = useToast();
  const colorScheme = useColorScheme();

  const [index, setIndex] = useState(0);
  const [routes] = useState([
    { key: 'evidence', title: 'Evidence' },
    { key: 'critiques', title: 'Critiques' },
    { key: 'history', title: 'History' },
  ]);

  const [reviseModalVisible, setReviseModalVisible] = useState(false);
  const [selectedCritiqueType, setSelectedCritiqueType] = useState<CritiqueType | 'all'>('all');
  const [selectedVersion, setSelectedVersion] = useState<number | null>(null);

  // Get belief
  const belief = beliefs.find((b) => b.id === id) || getBeliefById(id || '');

  if (!belief) {
    return (
      <ThemedView style={styles.container}>
        <ThemedView style={styles.errorContainer}>
          <ThemedText type="subtitle">Belief not found</ThemedText>
        </ThemedView>
      </ThemedView>
    );
  }

  const isOwner = isBeliefOwner(belief, currentUser);
  const critiques = getCritiquesForBelief(belief.id);
  const history = getRevisionHistory(belief.id);

  // Filter critiques by type
  const filteredCritiques = useMemo(() => {
    if (selectedCritiqueType === 'all') return critiques;
    return critiques.filter((c) => c.type === selectedCritiqueType);
  }, [critiques, selectedCritiqueType]);

  // Count critiques by type
  const critiqueCounts = useMemo(() => {
    const counts: Record<CritiqueType | 'all', number> = {
      all: critiques.length,
      'factual-error': 0,
      'logical-flaw': 0,
      'alternative-perspective': 0,
      'missing-context': 0,
    };
    critiques.forEach((c) => {
      counts[c.type]++;
    });
    return counts;
  }, [critiques]);

  const handleRevise = (updates: {
    title: string;
    description: string;
    evidence?: string[];
    addressedCritiques: string[];
    changeSummary: string;
  }) => {
    reviseBelief({
      beliefId: belief.id,
      title: updates.title,
      description: updates.description,
      evidence: updates.evidence,
      addressedCritiques: updates.addressedCritiques,
      changeSummary: updates.changeSummary,
      author: currentUser.name,
    });
    setReviseModalVisible(false);
    showToast(`Belief updated to v${belief.version + 1}`, 'success');
  };

  const handleWriteCritique = () => {
    router.push(`/belief/${id}/write-critique` as any);
  };

  // Evidence Tab Scene
  const EvidenceRoute = () => (
    <ScrollView
      style={styles.tabContent}
      contentContainerStyle={styles.tabScrollContent}
      showsVerticalScrollIndicator={false}
    >
      {belief.evidence && belief.evidence.length > 0 ? (
        <ThemedView style={styles.evidenceContainer}>
          {belief.evidence.map((item, idx) => (
            <ThemedView
              key={idx}
              style={[
                styles.evidenceCard,
                {
                  backgroundColor: Colors[colorScheme ?? 'light'].background,
                  borderColor: Colors[colorScheme ?? 'light'].icon,
                },
              ]}
            >
              <ThemedView style={styles.evidenceNumber}>
                <ThemedText style={styles.evidenceNumberText}>{idx + 1}</ThemedText>
              </ThemedView>
              <ThemedText style={styles.evidenceText}>{item}</ThemedText>
            </ThemedView>
          ))}
        </ThemedView>
      ) : (
        <ThemedView style={styles.emptyState}>
          <IconSymbol
            name="doc.text"
            size={48}
            color={Colors[colorScheme ?? 'light'].icon}
            style={styles.emptyIcon}
          />
          <ThemedText type="subtitle" style={styles.emptyTitle}>
            No Evidence Yet
          </ThemedText>
          <ThemedText style={styles.emptyText}>
            {isOwner
              ? 'Add supporting evidence to strengthen your belief.'
              : 'This belief has no supporting evidence listed.'}
          </ThemedText>
        </ThemedView>
      )}
    </ScrollView>
  );

  // Critiques Tab Scene
  const CritiquesRoute = () => {
    const renderCritique = ({ item }: { item: Critique }) => {
      const CRITIQUE_TYPE_LABELS: Record<CritiqueType, string> = {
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

      return (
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
            <ThemedView
              style={[
                styles.critiqueTypeBadge,
                { backgroundColor: CRITIQUE_TYPE_COLORS[item.type] + '20' },
              ]}
            >
              <ThemedText
                style={[styles.critiqueTypeText, { color: CRITIQUE_TYPE_COLORS[item.type] }]}
              >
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
          <ThemedText style={styles.critiqueContent}>{item.content}</ThemedText>
          <ThemedView style={styles.critiqueFooter}>
            <ThemedText style={styles.critiqueAuthor}>by {item.author}</ThemedText>
            <ThemedText style={styles.critiqueDate}>
              {item.createdAt.toLocaleDateString()}
            </ThemedText>
          </ThemedView>
        </ThemedView>
      );
    };

    return (
      <ThemedView style={styles.tabContent}>
        <CritiqueTypeFilter
          selectedType={selectedCritiqueType}
          onSelectType={setSelectedCritiqueType}
          counts={critiqueCounts}
        />
        {filteredCritiques.length > 0 ? (
          <FlatList
            data={filteredCritiques}
            renderItem={renderCritique}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.critiquesList}
            showsVerticalScrollIndicator={false}
          />
        ) : (
          <ThemedView style={styles.emptyState}>
            <IconSymbol
              name="bubble.left"
              size={48}
              color={Colors[colorScheme ?? 'light'].icon}
              style={styles.emptyIcon}
            />
            <ThemedText type="subtitle" style={styles.emptyTitle}>
              {selectedCritiqueType === 'all' ? 'No Critiques Yet' : 'No Critiques of This Type'}
            </ThemedText>
            <ThemedText style={styles.emptyText}>
              {selectedCritiqueType === 'all'
                ? 'Be the first to provide constructive feedback.'
                : 'Try selecting a different critique type.'}
            </ThemedText>
          </ThemedView>
        )}
        <TouchableOpacity
          style={[
            styles.writeCritiqueButton,
            { backgroundColor: Colors[colorScheme ?? 'light'].tint },
          ]}
          onPress={handleWriteCritique}
          activeOpacity={0.8}
        >
          <IconSymbol name="plus" size={20} color="#FFFFFF" />
          <ThemedText style={styles.writeCritiqueText}>Write a Critique</ThemedText>
        </TouchableOpacity>
      </ThemedView>
    );
  };

  // History Tab Scene
  const HistoryRoute = () => {
    const renderHistoryItem = ({ item }: { item: RevisionHistory }) => {
      const isSelected = selectedVersion === item.version;
      const canShowDiff = item.version > 1;

      return (
        <ThemedView style={styles.historyItemContainer}>
          <TouchableOpacity
            style={[
              styles.historyItem,
              {
                backgroundColor: Colors[colorScheme ?? 'light'].background,
                borderColor: isSelected
                  ? Colors[colorScheme ?? 'light'].tint
                  : Colors[colorScheme ?? 'light'].icon,
                borderWidth: isSelected ? 2 : 1,
              },
            ]}
            onPress={() => setSelectedVersion(isSelected ? null : item.version)}
            activeOpacity={0.7}
            disabled={!canShowDiff}
          >
            <ThemedView style={styles.historyHeader}>
              <ThemedView
                style={[
                  styles.versionBadge,
                  { backgroundColor: Colors[colorScheme ?? 'light'].tint + '20' },
                ]}
              >
                <ThemedText
                  style={[
                    styles.versionText,
                    { color: Colors[colorScheme ?? 'light'].tint },
                  ]}
                >
                  v{item.version}
                </ThemedText>
              </ThemedView>
              <ThemedText style={styles.historyDate}>
                {item.timestamp.toLocaleDateString()}
              </ThemedText>
            </ThemedView>
            <ThemedText style={styles.historyChanges}>{item.changes}</ThemedText>
            <ThemedText style={styles.historyAuthor}>by {item.author}</ThemedText>
          </TouchableOpacity>
          {isSelected && canShowDiff && (
            <DiffSummary
              fromVersion={item.version - 1}
              toVersion={item.version}
              summary={getDiffSummary(belief.id, item.version - 1, item.version)}
            />
          )}
        </ThemedView>
      );
    };

    return (
      <FlatList
        data={history}
        renderItem={renderHistoryItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.historyList}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <ThemedView style={styles.emptyState}>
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
              This belief has not been revised yet.
            </ThemedText>
          </ThemedView>
        }
      />
    );
  };

  const renderScene = SceneMap({
    evidence: EvidenceRoute,
    critiques: CritiquesRoute,
    history: HistoryRoute,
  });

  const renderTabBar = (props: any) => (
    <TabBar
      {...props}
      indicatorStyle={{
        backgroundColor: Colors[colorScheme ?? 'light'].tint,
        height: 3,
      }}
      style={{
        backgroundColor: Colors[colorScheme ?? 'light'].background,
        elevation: 0,
        shadowOpacity: 0,
        borderBottomWidth: 1,
        borderBottomColor: Colors[colorScheme ?? 'light'].icon + '40',
      }}
      labelStyle={{
        fontWeight: '600',
        fontSize: 14,
        textTransform: 'none',
      }}
      activeColor={Colors[colorScheme ?? 'light'].tint}
      inactiveColor={Colors[colorScheme ?? 'light'].icon}
    />
  );

  return (
    <ThemedView style={styles.container}>
      {/* Summary Card */}
      <ScrollView
        style={styles.summaryScrollView}
        contentContainerStyle={styles.summaryContent}
        showsVerticalScrollIndicator={false}
        scrollEnabled={false}
      >
        <ThemedView
          style={[
            styles.summaryCard,
            {
              backgroundColor: Colors[colorScheme ?? 'light'].background,
              borderColor: Colors[colorScheme ?? 'light'].icon,
            },
          ]}
        >
          <ThemedText type="subtitle" style={styles.summaryTitle} numberOfLines={2}>
            {belief.title}
          </ThemedText>
          <ThemedView style={styles.summaryMeta}>
            <ThemedView style={styles.metaRow}>
              <IconSymbol
                name="person.fill"
                size={14}
                color={Colors[colorScheme ?? 'light'].icon}
              />
              <ThemedText style={styles.summaryMetaText}>{belief.author}</ThemedText>
            </ThemedView>
            <ThemedView style={styles.metaRow}>
              <IconSymbol
                name="arrow.triangle.2.circlepath"
                size={14}
                color={Colors[colorScheme ?? 'light'].icon}
              />
              <ThemedText style={styles.summaryMetaText}>v{belief.version}</ThemedText>
            </ThemedView>
            <ThemedView style={styles.metaRow}>
              <IconSymbol
                name="calendar"
                size={14}
                color={Colors[colorScheme ?? 'light'].icon}
              />
              <ThemedText style={styles.summaryMetaText}>
                {belief.createdAt.toLocaleDateString()}
              </ThemedText>
            </ThemedView>
          </ThemedView>
          {isOwner && (
            <TouchableOpacity
              style={[
                styles.reviseButton,
                { backgroundColor: Colors[colorScheme ?? 'light'].tint },
              ]}
              onPress={() => setReviseModalVisible(true)}
              activeOpacity={0.8}
            >
              <IconSymbol name="pencil" size={16} color="#FFFFFF" />
              <ThemedText style={styles.reviseButtonText}>Revise Belief</ThemedText>
            </TouchableOpacity>
          )}
        </ThemedView>

        {/* Description Section */}
        <ThemedView style={styles.descriptionSection}>
          <ThemedText type="defaultSemiBold" style={styles.descriptionLabel}>
            Description
          </ThemedText>
          <ThemedText style={styles.descriptionText}>{belief.description}</ThemedText>
        </ThemedView>
      </ScrollView>

      {/* Tabbed Content */}
      <TabView
        navigationState={{ index, routes }}
        renderScene={renderScene}
        onIndexChange={setIndex}
        renderTabBar={renderTabBar}
        style={styles.tabView}
      />

      {/* Revise Modal */}
      <ReviseBeliefModal
        visible={reviseModalVisible}
        belief={belief}
        critiques={critiques}
        onClose={() => setReviseModalVisible(false)}
        onSave={handleRevise}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  summaryScrollView: {
    maxHeight: 280,
  },
  summaryContent: {
    padding: 16,
    paddingBottom: 0,
  },
  summaryCard: {
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    marginBottom: 12,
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
  summaryTitle: {
    marginBottom: 12,
  },
  summaryMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 12,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  summaryMetaText: {
    fontSize: 13,
    opacity: 0.7,
  },
  reviseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 8,
    padding: 12,
    marginTop: 4,
  },
  reviseButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  descriptionSection: {
    marginBottom: 16,
  },
  descriptionLabel: {
    fontSize: 16,
    marginBottom: 8,
  },
  descriptionText: {
    fontSize: 15,
    lineHeight: 22,
  },
  tabView: {
    flex: 1,
  },
  tabContent: {
    flex: 1,
  },
  tabScrollContent: {
    padding: 16,
  },
  evidenceContainer: {
    gap: 12,
  },
  evidenceCard: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    gap: 12,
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
  evidenceNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(142, 142, 147, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  evidenceNumberText: {
    fontSize: 12,
    fontWeight: '600',
  },
  evidenceText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 22,
  },
  critiquesList: {
    padding: 16,
    paddingTop: 0,
    gap: 12,
  },
  critiqueCard: {
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    gap: 12,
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
  critiqueHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  critiqueTypeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  critiqueTypeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  critiqueRating: {
    flexDirection: 'row',
    gap: 2,
  },
  critiqueContent: {
    fontSize: 15,
    lineHeight: 22,
  },
  critiqueFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  critiqueAuthor: {
    fontSize: 13,
    opacity: 0.7,
  },
  critiqueDate: {
    fontSize: 12,
    opacity: 0.5,
  },
  writeCritiqueButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 12,
    padding: 16,
    margin: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  writeCritiqueText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  historyList: {
    padding: 16,
  },
  historyItemContainer: {
    marginBottom: 12,
  },
  historyItem: {
    borderRadius: 12,
    padding: 16,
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
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  versionBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  versionText: {
    fontSize: 13,
    fontWeight: '600',
  },
  historyDate: {
    fontSize: 13,
    opacity: 0.7,
  },
  historyChanges: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 8,
  },
  historyAuthor: {
    fontSize: 13,
    opacity: 0.7,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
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
