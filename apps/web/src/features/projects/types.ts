import type {
  ClientDto,
  ProjectDto,
  ProjectPriority,
  ProjectStatus,
} from "@projectflow/shared";

export type { ClientDto, ProjectDto, ProjectPriority, ProjectStatus };

export type CreateProjectPayload = {
  name: string;
  clientId: string;
  teamLeadId: string;
  description?: string;
  objectives?: string;
  startDate?: string;
  deadline?: string;
  budget?: number;
  priority?: ProjectPriority;
  status?: ProjectStatus;
  technologies?: string[];
  gitUrl?: string;
  memberIds?: string[];
};
