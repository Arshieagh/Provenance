export type BeliefStatus = 'exploratory' | 'provisional' | 'core';

export interface Belief {
  id: string;
  title: string;
  description: string;
  // New structured fields
  claim: string; // One falsifiable statement
  scope: string; // Where/when/who it applies
  confidence: number; // 0-100
  grounds?: string[]; // List of one-line links or references (replaces evidence)
  non_claims?: string[]; // Explicit exclusions
  status: BeliefStatus; // exploratory, provisional, core
  // Legacy field (keeping for backwards compatibility)
  evidence?: string[]; // Array of evidence/source items
  author: string;
  createdAt: Date;
  updatedAt: Date;
  version: number;
}

export type CritiqueType =
  | 'factual-error'
  | 'logical-flaw'
  | 'alternative-perspective'
  | 'missing-context';

export interface Critique {
  id: string;
  beliefId: string;
  type: CritiqueType; // Critique type for filtering
  content: string;
  author: string;
  createdAt: Date;
  rating: number; // 1-5
  evidence?: string[]; // Optional supporting evidence links
  beliefSection?: string; // Which part of the belief is being critiqued
  addressedBy?: number; // Version number that addressed this critique
}

export interface RevisionHistory {
  id: string;
  beliefId: string;
  version: number;
  changes: string;
  timestamp: Date;
  author: string;
  addressedCritiques?: string[]; // IDs of critiques addressed in this revision
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}
