import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Belief, BeliefStatus } from '@/types';
import {
  getMockBeliefs,
  createBelief as createMockBelief,
  resetMockData,
  reviseBelief as reviseMockBelief,
} from '@/services/mockData';

interface BeliefsContextType {
  beliefs: Belief[];
  addBelief: (data: {
    title: string;
    description: string;
    claim: string;
    scope: string;
    confidence: number;
    grounds?: string[];
    non_claims?: string[];
    status: BeliefStatus;
    author: string;
  }) => Belief;
  updateBelief: (id: string, updates: Partial<Belief>) => void;
  deleteBelief: (id: string) => void;
  refreshBeliefs: () => void;
  reviseBelief: (data: {
    beliefId: string;
    title: string;
    description: string;
    evidence?: string[];
    addressedCritiques: string[];
    changeSummary: string;
    author: string;
  }) => void;
}

const BeliefsContext = createContext<BeliefsContextType | undefined>(undefined);

export function BeliefsProvider({ children }: { children: ReactNode }) {
  const [beliefs, setBeliefs] = useState<Belief[]>(getMockBeliefs());

  const addBelief = (data: {
    title: string;
    description: string;
    claim: string;
    scope: string;
    confidence: number;
    grounds?: string[];
    non_claims?: string[];
    status: BeliefStatus;
    author: string;
  }): Belief => {
    const newBelief = createMockBelief(data);
    setBeliefs((prev) => [newBelief, ...prev]);
    return newBelief;
  };

  const updateBelief = (id: string, updates: Partial<Belief>) => {
    setBeliefs((prev) =>
      prev.map((belief) =>
        belief.id === id
          ? {
              ...belief,
              ...updates,
              updatedAt: new Date(),
              version: belief.version + 1,
            }
          : belief
      )
    );
  };

  const deleteBelief = (id: string) => {
    setBeliefs((prev) => prev.filter((belief) => belief.id !== id));
  };

  const refreshBeliefs = () => {
    resetMockData();
    setBeliefs(getMockBeliefs());
  };

  const reviseBelief = (data: {
    beliefId: string;
    title: string;
    description: string;
    evidence?: string[];
    addressedCritiques: string[];
    changeSummary: string;
    author: string;
  }) => {
    const updatedBelief = reviseMockBelief(data);
    if (updatedBelief) {
      setBeliefs((prev) =>
        prev.map((belief) => (belief.id === data.beliefId ? updatedBelief : belief))
      );
    }
  };

  return (
    <BeliefsContext.Provider
      value={{
        beliefs,
        addBelief,
        updateBelief,
        deleteBelief,
        refreshBeliefs,
        reviseBelief,
      }}
    >
      {children}
    </BeliefsContext.Provider>
  );
}

export function useBeliefs() {
  const context = useContext(BeliefsContext);
  if (context === undefined) {
    throw new Error('useBeliefs must be used within a BeliefsProvider');
  }
  return context;
}
