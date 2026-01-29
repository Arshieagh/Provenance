import { Belief, Critique, RevisionHistory, BeliefStatus } from '@/types';

// Initial mock beliefs data
const mockBeliefs: Belief[] = [
  {
    id: '1',
    title: 'The Universe Had a Beginning',
    description: 'The Big Bang theory suggests that the universe originated from an extremely dense and hot state approximately 13.8 billion years ago. This is supported by cosmic microwave background radiation and the observed expansion of the universe.',
    claim: 'The universe originated from an extremely dense and hot state approximately 13.8 billion years ago',
    scope: 'Observable universe, cosmological time scales',
    confidence: 85,
    grounds: [
      'Hubble Space Telescope observations showing galactic recession (1990-present)',
      'COBE and WMAP satellite measurements of cosmic microwave background radiation',
      'Penzias and Wilson discovery of CMB radiation (1965)',
      'Observed abundance of light elements matching Big Bang nucleosynthesis predictions',
    ],
    status: 'core' as BeliefStatus,
    evidence: [
      'Hubble Space Telescope observations showing galactic recession (1990-present)',
      'COBE and WMAP satellite measurements of cosmic microwave background radiation',
      'Penzias and Wilson discovery of CMB radiation (1965)',
      'Observed abundance of light elements matching Big Bang nucleosynthesis predictions',
    ],
    author: 'Carl Sagan',
    createdAt: new Date('2024-01-15T10:30:00'),
    updatedAt: new Date('2024-01-16T14:20:00'),
    version: 2,
  },
  {
    id: '2',
    title: 'Consciousness is an Emergent Property',
    description: 'Consciousness arises from the complex interactions of neurons in the brain. It is not a separate substance but emerges from physical processes, much like how wetness emerges from water molecules.',
    claim: 'Consciousness arises from complex neural interactions and is not a separate substance',
    scope: 'Human consciousness, philosophical and neuroscientific context',
    confidence: 70,
    status: 'provisional' as BeliefStatus,
    author: 'Daniel Dennett',
    createdAt: new Date('2024-01-14T09:15:00'),
    updatedAt: new Date('2024-01-14T09:15:00'),
    version: 1,
  },
  {
    id: '3',
    title: 'Free Will is Compatible with Determinism',
    description: 'Compatibilism holds that free will and determinism are not mutually exclusive. We can be free even if our actions are determined by prior causes, as long as we act according to our own desires and beliefs.',
    claim: 'Free will and determinism are compatible',
    scope: 'Philosophical context, human agency',
    confidence: 60,
    status: 'provisional' as BeliefStatus,
    author: 'David Hume',
    createdAt: new Date('2024-01-13T16:45:00'),
    updatedAt: new Date('2024-01-13T18:30:00'),
    version: 1,
  },
  {
    id: '4',
    title: 'Climate Change is Primarily Human-Caused',
    description: 'The current warming trend is extremely likely due to human activities, particularly the emission of greenhouse gases. Multiple lines of evidence support this, including ice core data, atmospheric measurements, and climate models.',
    claim: 'Current warming trend is extremely likely due to human greenhouse gas emissions',
    scope: 'Global climate, industrial era',
    confidence: 95,
    grounds: [
      'Ice core data showing CO2 correlation with temperature over 800,000 years',
      'Atmospheric CO2 measurements at Mauna Loa Observatory (1958-present)',
      'IPCC Assessment Reports synthesizing thousands of peer-reviewed studies',
      'Satellite measurements of decreasing outgoing longwave radiation',
    ],
    status: 'core' as BeliefStatus,
    evidence: [
      'Ice core data showing CO2 correlation with temperature over 800,000 years',
      'Atmospheric CO2 measurements at Mauna Loa Observatory (1958-present)',
      'IPCC Assessment Reports synthesizing thousands of peer-reviewed studies',
      'Satellite measurements of decreasing outgoing longwave radiation',
    ],
    author: 'NASA Climate Team',
    createdAt: new Date('2024-01-12T11:00:00'),
    updatedAt: new Date('2024-01-12T11:00:00'),
    version: 1,
  },
  {
    id: '5',
    title: 'Knowledge Requires Justification',
    description: 'According to the traditional analysis, knowledge is justified true belief. To know something, you must believe it, it must be true, and you must have good reasons for believing it.',
    claim: 'Knowledge requires justification, truth, and belief',
    scope: 'Epistemology, philosophical definition',
    confidence: 75,
    grounds: [
      'Plato\'s Theaetetus dialogue exploring the nature of knowledge',
      'Gettier cases demonstrating limitations of the tripartite definition',
      'Epistemological theories requiring evidential support for knowledge claims',
    ],
    status: 'provisional' as BeliefStatus,
    evidence: [
      'Plato\'s Theaetetus dialogue exploring the nature of knowledge',
      'Gettier cases demonstrating limitations of the tripartite definition',
      'Epistemological theories requiring evidential support for knowledge claims',
    ],
    author: 'Plato',
    createdAt: new Date('2024-01-11T08:20:00'),
    updatedAt: new Date('2024-01-11T10:15:00'),
    version: 3,
  },
  {
    id: '6',
    title: 'Quantum Mechanics is Non-Deterministic',
    description: 'Unlike classical physics, quantum mechanics describes probabilities rather than certainties. The outcome of quantum measurements is fundamentally probabilistic, not just due to ignorance but as an inherent feature of nature.',
    claim: 'Quantum measurements produce fundamentally probabilistic outcomes',
    scope: 'Subatomic particles, quantum systems',
    confidence: 90,
    status: 'core' as BeliefStatus,
    author: 'Niels Bohr',
    createdAt: new Date('2024-01-10T15:30:00'),
    updatedAt: new Date('2024-01-10T15:30:00'),
    version: 1,
  },
  {
    id: '7',
    title: 'Language Shapes Thought',
    description: 'The Sapir-Whorf hypothesis suggests that the language we speak influences how we perceive and think about the world. Different languages may lead to different cognitive patterns and worldviews.',
    claim: 'Language influences perception and cognition',
    scope: 'Human language and thought',
    confidence: 65,
    status: 'exploratory' as BeliefStatus,
    author: 'Benjamin Lee Whorf',
    createdAt: new Date('2024-01-09T13:00:00'),
    updatedAt: new Date('2024-01-09T14:45:00'),
    version: 2,
  },
  {
    id: '8',
    title: 'Evolution by Natural Selection',
    description: 'Species evolve over time through the process of natural selection. Organisms with traits better suited to their environment are more likely to survive and reproduce, passing those traits to future generations.',
    claim: 'Species evolve through natural selection',
    scope: 'All living organisms, evolutionary biology',
    confidence: 95,
    status: 'core' as BeliefStatus,
    author: 'Charles Darwin',
    createdAt: new Date('2024-01-08T10:00:00'),
    updatedAt: new Date('2024-01-08T10:00:00'),
    version: 1,
  },
  {
    id: '9',
    title: 'Mathematics is Discovered, Not Invented',
    description: 'Mathematical Platonism holds that mathematical objects exist independently of human minds. We discover mathematical truths rather than invent them, similar to how we discover physical laws.',
    claim: 'Mathematical truths exist independently of human minds',
    scope: 'Mathematics, philosophy of mathematics',
    confidence: 50,
    status: 'exploratory' as BeliefStatus,
    author: 'Roger Penrose',
    createdAt: new Date('2024-01-07T09:30:00'),
    updatedAt: new Date('2024-01-07T11:00:00'),
    version: 1,
  },
  {
    id: '10',
    title: 'Artificial Intelligence Can Achieve Human-Level Intelligence',
    description: 'There is no fundamental barrier preventing machines from achieving human-level or even superhuman intelligence. The brain is a biological computer, and its functions can, in principle, be replicated in silicon.',
    claim: 'Machines can achieve human-level intelligence',
    scope: 'Artificial intelligence, future technology',
    confidence: 70,
    status: 'provisional' as BeliefStatus,
    author: 'Ray Kurzweil',
    createdAt: new Date('2024-01-06T14:15:00'),
    updatedAt: new Date('2024-01-06T16:20:00'),
    version: 2,
  },
  {
    id: '11',
    title: 'Ethics is Objective',
    description: 'Moral realism claims that there are objective moral truths that exist independently of human opinion. Actions are right or wrong regardless of what any individual or culture believes about them.',
    claim: 'Objective moral truths exist independently of human opinion',
    scope: 'Ethics, moral philosophy',
    confidence: 55,
    status: 'exploratory' as BeliefStatus,
    author: 'Immanuel Kant',
    createdAt: new Date('2024-01-05T11:45:00'),
    updatedAt: new Date('2024-01-05T11:45:00'),
    version: 1,
  },
  {
    id: '12',
    title: 'Time is an Illusion',
    description: 'According to the block universe theory in physics, past, present, and future all exist simultaneously. The flow of time is an illusion created by our consciousness moving through the four-dimensional spacetime.',
    claim: 'Time is not fundamentally flowing',
    scope: 'Physics, spacetime',
    confidence: 60,
    status: 'exploratory' as BeliefStatus,
    author: 'Albert Einstein',
    createdAt: new Date('2024-01-04T08:00:00'),
    updatedAt: new Date('2024-01-04T09:30:00'),
    version: 1,
  },
];

// Mock critiques data
const mockCritiques: Record<string, Critique[]> = {
  '1': [
    {
      id: 'c1-1',
      beliefId: '1',
      type: 'alternative-perspective',
      content: 'While the Big Bang theory is well-supported, it doesn\'t necessarily prove the universe had an absolute beginning. It could be part of a larger cyclical process.',
      author: 'Roger Penrose',
      createdAt: new Date('2024-01-16T10:00:00'),
      rating: 4,
    },
    {
      id: 'c1-2',
      beliefId: '1',
      type: 'alternative-perspective',
      content: 'The cosmic microwave background radiation is indeed strong evidence, but alternative theories like steady state models with modifications should also be considered.',
      author: 'Fred Hoyle',
      createdAt: new Date('2024-01-16T12:30:00'),
      rating: 3,
    },
    {
      id: 'c1-3',
      beliefId: '1',
      type: 'alternative-perspective',
      content: 'This explanation is consistent with current observational data and supported by multiple independent lines of evidence. Well articulated.',
      author: 'Neil deGrasse Tyson',
      createdAt: new Date('2024-01-16T15:00:00'),
      rating: 5,
    },
  ],
  '2': [
    {
      id: 'c2-1',
      beliefId: '2',
      type: 'missing-context',
      content: 'The hard problem of consciousness remains unexplained by emergence theories. How do subjective experiences arise from objective physical processes?',
      author: 'David Chalmers',
      createdAt: new Date('2024-01-14T11:00:00'),
      rating: 3,
    },
    {
      id: 'c2-2',
      beliefId: '2',
      type: 'missing-context',
      content: 'Emergentism provides a compelling framework, but it may underestimate the explanatory gap between neural activity and phenomenal experience.',
      author: 'Thomas Nagel',
      createdAt: new Date('2024-01-14T13:20:00'),
      rating: 4,
    },
  ],
  '3': [
    {
      id: 'c3-1',
      beliefId: '3',
      type: 'logical-flaw',
      content: 'Compatibilism seems to redefine "free will" in a way that doesn\'t match our intuitive understanding. If our actions are determined, how can we be truly responsible?',
      author: 'Galen Strawson',
      createdAt: new Date('2024-01-13T17:00:00'),
      rating: 3,
    },
    {
      id: 'c3-2',
      beliefId: '3',
      type: 'alternative-perspective',
      content: 'This position elegantly resolves the apparent conflict between causation and moral responsibility. Our desires and beliefs are what make actions ours.',
      author: 'Harry Frankfurt',
      createdAt: new Date('2024-01-13T19:00:00'),
      rating: 5,
    },
    {
      id: 'c3-3',
      beliefId: '3',
      type: 'alternative-perspective',
      content: 'The key insight here is distinguishing between external constraints and internal motivation. Freedom is about acting on our own authentic desires.',
      author: 'Susan Wolf',
      createdAt: new Date('2024-01-13T20:15:00'),
      rating: 4,
    },
  ],
};

// Mock revision history data
const mockHistory: Record<string, RevisionHistory[]> = {
  '1': [
    {
      id: 'h1-1',
      beliefId: '1',
      version: 1,
      changes: 'Initial creation of belief',
      timestamp: new Date('2024-01-15T10:30:00'),
      author: 'Carl Sagan',
    },
    {
      id: 'h1-2',
      beliefId: '1',
      version: 2,
      changes: 'Added mention of cosmic microwave background radiation as supporting evidence',
      timestamp: new Date('2024-01-16T14:20:00'),
      author: 'Carl Sagan',
    },
  ],
  '5': [
    {
      id: 'h5-1',
      beliefId: '5',
      version: 1,
      changes: 'Initial creation of belief',
      timestamp: new Date('2024-01-11T08:20:00'),
      author: 'Plato',
    },
    {
      id: 'h5-2',
      beliefId: '5',
      version: 2,
      changes: 'Clarified the distinction between belief and knowledge',
      timestamp: new Date('2024-01-11T09:30:00'),
      author: 'Plato',
    },
    {
      id: 'h5-3',
      beliefId: '5',
      version: 3,
      changes: 'Added emphasis on the requirement of justification',
      timestamp: new Date('2024-01-11T10:15:00'),
      author: 'Plato',
    },
  ],
  '7': [
    {
      id: 'h7-1',
      beliefId: '7',
      version: 1,
      changes: 'Initial creation of belief',
      timestamp: new Date('2024-01-09T13:00:00'),
      author: 'Benjamin Lee Whorf',
    },
    {
      id: 'h7-2',
      beliefId: '7',
      version: 2,
      changes: 'Expanded on cognitive implications of linguistic differences',
      timestamp: new Date('2024-01-09T14:45:00'),
      author: 'Benjamin Lee Whorf',
    },
  ],
  '10': [
    {
      id: 'h10-1',
      beliefId: '10',
      version: 1,
      changes: 'Initial creation of belief',
      timestamp: new Date('2024-01-06T14:15:00'),
      author: 'Ray Kurzweil',
    },
    {
      id: 'h10-2',
      beliefId: '10',
      version: 2,
      changes: 'Added comparison between biological and artificial computation',
      timestamp: new Date('2024-01-06T16:20:00'),
      author: 'Ray Kurzweil',
    },
  ],
};

let beliefsState = [...mockBeliefs];

export function getMockBeliefs(): Belief[] {
  return beliefsState;
}

export function getBeliefById(id: string): Belief | undefined {
  return beliefsState.find((belief) => belief.id === id);
}

export function getCritiquesForBelief(beliefId: string): Critique[] {
  return mockCritiques[beliefId] || [];
}

export function getRevisionHistory(beliefId: string): RevisionHistory[] {
  return mockHistory[beliefId] || [];
}

export function createBelief(data: {
  title: string;
  description: string;
  claim: string;
  scope: string;
  confidence: number;
  grounds?: string[];
  non_claims?: string[];
  status: BeliefStatus;
  author: string;
}): Belief {
  const newBelief: Belief = {
    id: Date.now().toString(),
    title: data.title,
    description: data.description,
    claim: data.claim,
    scope: data.scope,
    confidence: data.confidence,
    grounds: data.grounds,
    non_claims: data.non_claims,
    status: data.status,
    author: data.author,
    createdAt: new Date(),
    updatedAt: new Date(),
    version: 1,
  };

  beliefsState = [newBelief, ...beliefsState];
  return newBelief;
}

export function resetMockData(): void {
  beliefsState = [...mockBeliefs];
}

export function reviseBelief(data: {
  beliefId: string;
  title: string;
  description: string;
  evidence?: string[];
  addressedCritiques: string[];
  changeSummary: string;
  author: string;
}): Belief | undefined {
  const belief = beliefsState.find((b) => b.id === data.beliefId);
  if (!belief) {
    return undefined;
  }

  // Increment version
  const newVersion = belief.version + 1;
  const now = new Date();

  // Update belief
  belief.title = data.title;
  belief.description = data.description;
  belief.evidence = data.evidence;
  belief.updatedAt = now;
  belief.version = newVersion;

  // Create revision history entry
  const newHistoryEntry: RevisionHistory = {
    id: `h${data.beliefId}-${Date.now()}`,
    beliefId: data.beliefId,
    version: newVersion,
    changes: data.changeSummary,
    timestamp: now,
    author: data.author,
    addressedCritiques: data.addressedCritiques,
  };

  // Add to history
  if (!mockHistory[data.beliefId]) {
    mockHistory[data.beliefId] = [];
  }
  mockHistory[data.beliefId].push(newHistoryEntry);

  // Mark critiques as addressed
  if (mockCritiques[data.beliefId]) {
    data.addressedCritiques.forEach((critiqueId) => {
      const critique = mockCritiques[data.beliefId].find((c) => c.id === critiqueId);
      if (critique) {
        critique.addressedBy = newVersion;
      }
    });
  }

  return belief;
}

// Feed ranking functions

export function getBeliefsNeedingCritique(limit: number = 4): Belief[] {
  const beliefsWithCritiqueCounts = beliefsState.map((belief) => ({
    belief,
    critiqueCount: getCritiquesForBelief(belief.id).length,
  }));

  // Sort by critique count (ascending), then by creation date (descending)
  beliefsWithCritiqueCounts.sort((a, b) => {
    if (a.critiqueCount !== b.critiqueCount) {
      return a.critiqueCount - b.critiqueCount;
    }
    return b.belief.createdAt.getTime() - a.belief.createdAt.getTime();
  });

  return beliefsWithCritiqueCounts.slice(0, limit).map((item) => item.belief);
}

export function getRecentRevisions(limit: number = 4): Belief[] {
  // Filter beliefs that have been updated (updatedAt !== createdAt)
  const revisedBeliefs = beliefsState.filter(
    (belief) => belief.updatedAt.getTime() !== belief.createdAt.getTime()
  );

  // Sort by updatedAt (descending)
  revisedBeliefs.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());

  return revisedBeliefs.slice(0, limit);
}

export function getNewBeliefs(limit: number = 6): Belief[] {
  // Sort by createdAt (descending)
  const sortedBeliefs = [...beliefsState].sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
  );

  return sortedBeliefs.slice(0, limit);
}

export function getFeedData(): {
  needingCritique: Belief[];
  recentRevisions: Belief[];
  newBeliefs: Belief[];
} {
  return {
    needingCritique: getBeliefsNeedingCritique(),
    recentRevisions: getRecentRevisions(),
    newBeliefs: getNewBeliefs(),
  };
}

// User and ownership functions

export function getCurrentUser() {
  return {
    id: 'user-1',
    name: 'John Doe',
    email: 'john.doe@example.com',
  };
}

export function isBeliefOwner(belief: Belief, user: { name: string }): boolean {
  return belief.author === user.name;
}

export function getDiffSummary(
  beliefId: string,
  fromVersion: number,
  toVersion: number
): string {
  const history = getRevisionHistory(beliefId);

  const fromEntry = history.find((h) => h.version === fromVersion);
  const toEntry = history.find((h) => h.version === toVersion);

  if (!fromEntry || !toEntry) {
    return 'Version comparison unavailable';
  }

  if (fromVersion === toVersion) {
    return 'No changes - same version';
  }

  // Generate summary based on the changes description
  return toEntry.changes;
}

// Critique creation function
export function createCritique(data: {
  beliefId: string;
  type: Critique['type'];
  content: string;
  author: string;
  beliefSection?: string;
  evidence?: string[];
  rating?: number;
}): Critique {
  const newCritique: Critique = {
    id: `c${data.beliefId}-${Date.now()}`,
    beliefId: data.beliefId,
    type: data.type,
    content: data.content,
    author: data.author,
    createdAt: new Date(),
    rating: data.rating || 3,
    evidence: data.evidence,
    beliefSection: data.beliefSection,
  };

  // Add to mock critiques
  if (!mockCritiques[data.beliefId]) {
    mockCritiques[data.beliefId] = [];
  }
  mockCritiques[data.beliefId] = [newCritique, ...mockCritiques[data.beliefId]];

  return newCritique;
}

// User statistics functions

export function getBeliefsOwnedByUser(userName: string): Belief[] {
  return beliefsState.filter((belief) => belief.author === userName);
}

export function getCritiquesWrittenByUser(userName: string): Critique[] {
  const allCritiques: Critique[] = [];
  Object.values(mockCritiques).forEach((critiquesArray) => {
    critiquesArray.forEach((critique) => {
      if (critique.author === userName) {
        allCritiques.push(critique);
      }
    });
  });
  return allCritiques;
}

export function getRevisionsCountByUser(userName: string): number {
  let count = 0;
  Object.values(mockHistory).forEach((historyArray) => {
    historyArray.forEach((entry) => {
      if (entry.author === userName && entry.version > 1) {
        count++;
      }
    });
  });
  return count;
}
