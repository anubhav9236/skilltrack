import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import {
  Opportunity,
  OpportunityInput,
  OpportunityFilters,
  ApplicationStatus,
} from '../types/database';
import { appwriteService } from '../services/appwriteService';
import { isAppwriteConfigured } from '../lib/appwrite';
import { useAuth } from './AuthContext';
import { INITIAL_MOCK_OPPORTUNITIES } from '../services/mockData';
import { getDaysLeft } from '../lib/utils';
import confetti from 'canvas-confetti';

interface OpportunityStats {
  total: number;
  saved: number;
  inProgress: number;
  completed: number;
  upcomingDeadlinesCount: number;
  expiredCount: number;
  selectedCount: number;
  appliedCount: number;
  interviewCount: number;
}

interface OpportunityContextType {
  opportunities: Opportunity[];
  filteredOpportunities: Opportunity[];
  loading: boolean;
  error: string | null;
  filters: OpportunityFilters;
  stats: OpportunityStats;
  setFilters: React.Dispatch<React.SetStateAction<OpportunityFilters>>;
  resetFilters: () => void;
  addOpportunity: (input: OpportunityInput) => Promise<Opportunity>;
  editOpportunity: (id: string, updates: Partial<OpportunityInput>) => Promise<void>;
  removeOpportunity: (id: string) => Promise<void>;
  toggleSave: (id: string) => Promise<void>;
  changeStatus: (id: string, status: ApplicationStatus) => Promise<void>;
  refreshOpportunities: () => Promise<void>;
}

const defaultFilters: OpportunityFilters = {
  search: '',
  category: 'All',
  status: 'All',
  priority: 'All',
  sortBy: 'deadline',
  sortOrder: 'asc',
};

const OpportunityContext = createContext<OpportunityContextType | undefined>(undefined);

export const OpportunityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isDemoMode } = useAuth();
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<OpportunityFilters>(defaultFilters);

  const fetchOpportunities = useCallback(async () => {
    if (!user) {
      setOpportunities([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    if (isDemoMode || !isAppwriteConfigured()) {
      const stored = localStorage.getItem(`skilltrack_opps_${user.$id}`);
      if (stored) {
        try {
          setOpportunities(JSON.parse(stored));
        } catch {
          setOpportunities(INITIAL_MOCK_OPPORTUNITIES);
        }
      } else if (user.$id.startsWith('demo-')) {
        setOpportunities(INITIAL_MOCK_OPPORTUNITIES);
        localStorage.setItem(`skilltrack_opps_${user.$id}`, JSON.stringify(INITIAL_MOCK_OPPORTUNITIES));
      } else {
        setOpportunities([]);
      }
      setLoading(false);
      return;
    }

    try {
      const data = await appwriteService.listUserOpportunities(user.$id);
      setOpportunities(data);
    } catch (err: any) {
      console.error('[OpportunityContext] Failed to load opportunities from Appwrite TablesDB:', err);
      if (err?.code === 404) {
        setError('Notice: Table "opportunities" is pending setup in Appwrite Console. Currently using local workspace storage.');
        const stored = localStorage.getItem(`skilltrack_opps_${user.$id}`);
        if (stored) {
          try {
            setOpportunities(JSON.parse(stored));
          } catch {
            setOpportunities([]);
          }
        } else {
          setOpportunities([]);
        }
      } else {
        setError(err?.message || 'Could not load opportunities from Appwrite TablesDB.');
      }
    } finally {
      setLoading(false);
    }
  }, [user, isDemoMode]);

  useEffect(() => {
    fetchOpportunities();
  }, [fetchOpportunities]);

  const syncDemoStorage = (updated: Opportunity[]) => {
    if (user && (isDemoMode || !isAppwriteConfigured())) {
      localStorage.setItem(`skilltrack_opps_${user.$id}`, JSON.stringify(updated));
    }
  };

  const addOpportunity = async (input: OpportunityInput): Promise<Opportunity> => {
    if (!user) throw new Error('User must be logged in to create an opportunity.');

    if (isDemoMode || !isAppwriteConfigured()) {
      const newOpp: Opportunity = {
        ...input,
        $id: 'opp-' + Date.now(),
        $createdAt: new Date().toISOString(),
        userId: user.$id,
      };
      const updated = [newOpp, ...opportunities];
      setOpportunities(updated);
      syncDemoStorage(updated);
      return newOpp;
    }

    try {
      const created = await appwriteService.createOpportunity(user.$id, input);
      setOpportunities((prev) => [created, ...prev]);
      return created;
    } catch (err: any) {
      if (err?.code === 404) {
        const newOpp: Opportunity = {
          ...input,
          $id: 'opp-' + Date.now(),
          $createdAt: new Date().toISOString(),
          userId: user.$id,
        };
        const updated = [newOpp, ...opportunities];
        setOpportunities(updated);
        localStorage.setItem(`skilltrack_opps_${user.$id}`, JSON.stringify(updated));
        return newOpp;
      }
      throw err;
    }
  };

  const editOpportunity = async (id: string, updates: Partial<OpportunityInput>) => {
    if (isDemoMode || !isAppwriteConfigured()) {
      const updated = opportunities.map((opp) =>
        opp.$id === id ? { ...opp, ...updates, $updatedAt: new Date().toISOString() } : opp
      );
      setOpportunities(updated);
      syncDemoStorage(updated);
      return;
    }

    try {
      const updated = await appwriteService.updateOpportunity(id, updates);
      setOpportunities((prev) => prev.map((opp) => (opp.$id === id ? updated : opp)));
    } catch (err: any) {
      if (err?.code === 404 && user) {
        const updated = opportunities.map((opp) =>
          opp.$id === id ? { ...opp, ...updates, $updatedAt: new Date().toISOString() } : opp
        );
        setOpportunities(updated);
        localStorage.setItem(`skilltrack_opps_${user.$id}`, JSON.stringify(updated));
        return;
      }
      throw err;
    }
  };

  const removeOpportunity = async (id: string) => {
    if (isDemoMode || !isAppwriteConfigured()) {
      const updated = opportunities.filter((opp) => opp.$id !== id);
      setOpportunities(updated);
      syncDemoStorage(updated);
      return;
    }

    try {
      await appwriteService.deleteOpportunity(id);
      setOpportunities((prev) => prev.filter((opp) => opp.$id !== id));
    } catch (err: any) {
      if (err?.code === 404 && user) {
        const updated = opportunities.filter((opp) => opp.$id !== id);
        setOpportunities(updated);
        localStorage.setItem(`skilltrack_opps_${user.$id}`, JSON.stringify(updated));
        return;
      }
      throw err;
    }
  };

  const toggleSave = async (id: string) => {
    const opp = opportunities.find((o) => o.$id === id);
    if (!opp) return;

    const newSaved = !opp.isSaved;
    setOpportunities((prev) => prev.map((o) => (o.$id === id ? { ...o, isSaved: newSaved } : o)));

    if (isDemoMode || !isAppwriteConfigured()) {
      const updated = opportunities.map((o) => (o.$id === id ? { ...o, isSaved: newSaved } : o));
      syncDemoStorage(updated);
      return;
    }

    try {
      await appwriteService.toggleSaved(id, opp.isSaved);
    } catch (err: any) {
      if (err?.code === 404 && user) {
        const updated = opportunities.map((o) => (o.$id === id ? { ...o, isSaved: newSaved } : o));
        localStorage.setItem(`skilltrack_opps_${user.$id}`, JSON.stringify(updated));
        return;
      }
      setOpportunities((prev) => prev.map((o) => (o.$id === id ? { ...o, isSaved: opp.isSaved } : o)));
    }
  };

  const changeStatus = async (id: string, status: ApplicationStatus) => {
    const opp = opportunities.find((o) => o.$id === id);
    if (!opp) return;

    if (status === 'Selected') {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#4F46E5', '#10B981', '#F59E0B', '#EC4899'],
        });
      } catch {
        // Confetti fallback
      }
    }

    setOpportunities((prev) => prev.map((o) => (o.$id === id ? { ...o, status } : o)));

    if (isDemoMode || !isAppwriteConfigured()) {
      const updated = opportunities.map((o) => (o.$id === id ? { ...o, status } : o));
      syncDemoStorage(updated);
      return;
    }

    try {
      await appwriteService.updateStatus(id, status);
    } catch (err: any) {
      if (err?.code === 404 && user) {
        const updated = opportunities.map((o) => (o.$id === id ? { ...o, status } : o));
        localStorage.setItem(`skilltrack_opps_${user.$id}`, JSON.stringify(updated));
        return;
      }
      setOpportunities((prev) => prev.map((o) => (o.$id === id ? { ...o, status: opp.status } : o)));
    }
  };

  const resetFilters = () => setFilters(defaultFilters);

  const filteredOpportunities = useMemo(() => {
    return opportunities
      .filter((item) => {
        if (filters.search.trim()) {
          const query = filters.search.toLowerCase();
          const matchesTitle = item.title.toLowerCase().includes(query);
          const matchesOrg = item.organization.toLowerCase().includes(query);
          const matchesDesc = (item.description || '').toLowerCase().includes(query);
          const matchesNotes = (item.notes || '').toLowerCase().includes(query);
          if (!matchesTitle && !matchesOrg && !matchesDesc && !matchesNotes) return false;
        }
        if (filters.category !== 'All' && item.category !== filters.category) return false;
        if (filters.status !== 'All') {
          const matchesNormalized =
            item.status === filters.status ||
            (filters.status === 'Planning to Apply' && item.status === 'Planning') ||
            (filters.status === 'Under Review' && item.status === 'Shortlisted');
          if (!matchesNormalized) return false;
        }
        if (filters.priority !== 'All' && item.priority !== filters.priority) return false;
        return true;
      })
      .sort((a, b) => {
        let comparison = 0;
        if (filters.sortBy === 'deadline') {
          comparison = new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
        } else if (filters.sortBy === 'createdAt') {
          comparison = new Date(b.$createdAt).getTime() - new Date(a.$createdAt).getTime();
        } else if (filters.sortBy === 'title') {
          comparison = a.title.localeCompare(b.title);
        } else if (filters.sortBy === 'priority') {
          const rank = { High: 3, Medium: 2, Low: 1 };
          comparison = rank[b.priority] - rank[a.priority];
        }
        return filters.sortOrder === 'asc' ? comparison : -comparison;
      });
  }, [opportunities, filters]);

  const stats = useMemo<OpportunityStats>(() => {
    let saved = 0;
    let inProgress = 0;
    let completed = 0;
    let upcomingDeadlinesCount = 0;
    let expiredCount = 0;
    let selectedCount = 0;
    let appliedCount = 0;
    let interviewCount = 0;

    opportunities.forEach((opp) => {
      if (opp.isSaved) saved++;
      if (['Planning', 'Planning to Apply', 'Applied', 'Under Review', 'Shortlisted', 'Interview'].includes(opp.status)) {
        inProgress++;
      }
      if (['Applied', 'Under Review', 'Shortlisted', 'Interview', 'Selected', 'Rejected'].includes(opp.status)) {
        appliedCount++;
      }
      if (['Shortlisted', 'Interview'].includes(opp.status)) {
        interviewCount++;
      }
      if (['Selected', 'Rejected', 'Withdrawn'].includes(opp.status)) completed++;
      if (opp.status === 'Selected') selectedCount++;

      const days = getDaysLeft(opp.deadline);
      if (days < 0) {
        expiredCount++;
      } else if (days <= 7) {
        upcomingDeadlinesCount++;
      }
    });

    return {
      total: opportunities.length,
      saved,
      inProgress,
      completed,
      upcomingDeadlinesCount,
      expiredCount,
      selectedCount,
      appliedCount,
      interviewCount,
    };
  }, [opportunities]);

  return (
    <OpportunityContext.Provider
      value={{
        opportunities,
        filteredOpportunities,
        loading,
        error,
        filters,
        stats,
        setFilters,
        resetFilters,
        addOpportunity,
        editOpportunity,
        removeOpportunity,
        toggleSave,
        changeStatus,
        refreshOpportunities: fetchOpportunities,
      }}
    >
      {children}
    </OpportunityContext.Provider>
  );
};

export function useOpportunities() {
  const context = useContext(OpportunityContext);
  if (!context) {
    throw new Error('useOpportunities must be used within an OpportunityProvider');
  }
  return context;
}
