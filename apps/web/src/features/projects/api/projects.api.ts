import { ClientStatus, Priority, ProjectStatus } from '@projectflow/shared';
import { apiClient } from '@/lib/api';

export interface ProjectListItem {
  id: string;
  name: string;
  status: ProjectStatus;
  priority: Priority;
  startDate: string | null;
  deadline: string | null;
  budget: number | null;
  technologies: string[];
  updatedAt: string;
  client: {
    id: string;
    name: string;
    status: ClientStatus;
  };
  teamLead: {
    id: string;
    firstName: string;
    lastName: string;
    avatarUrl: string | null;
  } | null;
  _count: {
    members: number;
  };
}

export interface PaginatedProjectsResponse {
  data: ProjectListItem[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ProjectsQueryParams {
  search?: string;
  status?: ProjectStatus | '';
  priority?: Priority | '';
  clientId?: string;
  sortBy?: 'updatedAt' | 'deadline' | 'name' | 'priority';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export const projectsApi = {
  list: (params: ProjectsQueryParams) => {
    const query = new URLSearchParams();
    if (params.search) query.set('search', params.search);
    if (params.status) query.set('status', params.status);
    if (params.priority) query.set('priority', params.priority);
    if (params.clientId) query.set('clientId', params.clientId);
    if (params.sortBy) query.set('sortBy', params.sortBy);
    if (params.sortOrder) query.set('sortOrder', params.sortOrder);
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));

    const qs = query.toString();
    return apiClient.get<PaginatedProjectsResponse>(
      `/projects${qs ? `?${qs}` : ''}`,
    );
  },
};
