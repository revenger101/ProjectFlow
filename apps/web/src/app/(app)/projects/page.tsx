'use client';

import { RoleCode } from '@projectflow/shared';
import { ProjectsListView } from '@/features/projects/components/projects-list-view';
import { useAuth } from '@/lib/auth';

export default function ProjectsPage() {
  const { user } = useAuth();
  const canCreateProject =
    user?.role === RoleCode.SUPER_ADMIN || user?.role === RoleCode.TEAM_LEAD;

  return <ProjectsListView canCreateProject={canCreateProject} />;
}
