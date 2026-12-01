'use client';

import { useState, useMemo } from 'react';

import type { Incident, IncidentType, Priority, Status } from '@/types/incident';

export type SortField = 'createdAt' | 'priority';
export type SortDir = 'asc' | 'desc';

const PRIORITY_ORDER: Record<Priority, number> = { high: 0, medium: 1, low: 2 };
const PAGE_SIZE = 5;

interface Filters {
  type: IncidentType | 'all';
  status: Status | 'all';
  priority: Priority | 'all';
  search: string;
}

/**
 * Hook zarządzający filtrowaniem, sortowaniem i paginacją historii raportów.
 * Wydzielony z komponentu żeby HistoryPage pozostała czytelna (<150 linii).
 */
export const useHistoryFilters = (incidents: Incident[]) => {
  const [filters, setFilters] = useState<Filters>({
    type: 'all',
    status: 'all',
    priority: 'all',
    search: '',
  });
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [page, setPage] = useState(0);

  /** Zmiana jednego filtra resetuje paginację do strony 0 */
  const setFilter = <K extends keyof Filters>(key: K, value: Filters[K]) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(0);
  };

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('desc');
    }
    setPage(0);
  };

  const filtered = useMemo(() => {
    return incidents
      .filter((inc) => {
        if (filters.type !== 'all' && inc.type !== filters.type) return false;
        if (filters.status !== 'all' && inc.status !== filters.status) return false;
        if (filters.priority !== 'all' && inc.priority !== filters.priority) return false;
        if (filters.search.trim()) {
          const q = filters.search.toLowerCase();
          const matchTitle = inc.title.toLowerCase().includes(q);
          const matchLocation = inc.location.address.toLowerCase().includes(q);
          if (!matchTitle && !matchLocation) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortField === 'createdAt') {
          const diff = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          return sortDir === 'asc' ? diff : -diff;
        }
        // Sortowanie po priorytecie: high=0, medium=1, low=2
        const diff = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
        return sortDir === 'asc' ? diff : -diff;
      });
  }, [incidents, filters, sortField, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

  return {
    filters,
    setFilter,
    sortField,
    sortDir,
    toggleSort,
    paginated,
    filtered,
    page,
    setPage,
    totalPages,
  };
};
