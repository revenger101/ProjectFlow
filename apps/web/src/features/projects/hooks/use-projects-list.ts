'use client';

import { useCallback, useEffect, useState } from 'react';
import { Priority, ProjectStatus } from '@projectflow/shared';
import { ProjectListItem, projectsApi } from '../api/projects.api';

export function useProjectsList(initialLimit = 12) {
  const [projects, setProjects] = useState<ProjectListItem[]>([]);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [status, setStatus] = useState<ProjectStatus | ''>('');
  const [priority, setPriority] = useState<Priority | ''>('');
  const [sortBy, setSortBy] = useState<'updatedAt' | 'deadline' | 'name'>('updatedAt');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const loadProjects = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await projectsApi.list({
        search: debouncedSearch,
        status,
        priority,
        sortBy,
        sortOrder: sortBy === 'name' || sortBy === 'deadline' ? 'asc' : 'desc',
        page,
        limit: initialLimit,
      });
      setProjects(response.data);
      setTotalPages(response.meta.totalPages);
      setTotal(response.meta.total);
    } catch {
      setError('Impossible de charger la liste des projets.');
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, status, priority, sortBy, page, initialLimit]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const resetFilters = useCallback(() => {
    setSearch('');
    setDebouncedSearch('');
    setStatus('');
    setPriority('');
    setSortBy('updatedAt');
    setPage(1);
  }, []);

  return {
    projects,
    search,
    setSearch,
    status,
    setStatus: (val: ProjectStatus | '') => {
      setStatus(val);
      setPage(1);
    },
    priority,
    setPriority: (val: Priority | '') => {
      setPriority(val);
      setPage(1);
    },
    sortBy,
    setSortBy: (val: 'updatedAt' | 'deadline' | 'name') => {
      setSortBy(val);
      setPage(1);
    },
    page,
    setPage,
    totalPages,
    total,
    isLoading,
    error,
    reload: loadProjects,
    resetFilters,
    hasActiveFilters: Boolean(debouncedSearch || status || priority),
  };
}
