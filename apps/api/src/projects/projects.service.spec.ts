import { Priority, ProjectStatus, RoleCode } from '@projectflow/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ProjectsService } from './projects.service';

describe('ProjectsService (US-102)', () => {
  let service: ProjectsService;

  const prismaMock = {
    project: {
      findMany: vi.fn(),
      count: vi.fn(),
    },
    $transaction: vi.fn((ops: Promise<unknown>[]) => Promise.all(ops)),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    service = new ProjectsService(prismaMock as never);
  });

  it('does not restrict visibility for TEAM_LEAD', async () => {
    prismaMock.project.findMany.mockResolvedValue([]);
    prismaMock.project.count.mockResolvedValue(0);

    await service.findAll(
      { page: 1, limit: 12 },
      { id: 'u-lead', role: RoleCode.TEAM_LEAD },
    );

    expect(prismaMock.project.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {},
      }),
    );
  });

  it('restricts visibility to assigned projects for DEVELOPER', async () => {
    prismaMock.project.findMany.mockResolvedValue([]);
    prismaMock.project.count.mockResolvedValue(0);

    await service.findAll(
      { status: ProjectStatus.EN_DEVELOPPEMENT, priority: Priority.HAUTE },
      { id: 'u-dev', role: RoleCode.DEVELOPER },
    );

    expect(prismaMock.project.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          AND: [
            { status: ProjectStatus.EN_DEVELOPPEMENT },
            { priority: Priority.HAUTE },
            {
              OR: [
                { teamLeadId: 'u-dev' },
                { members: { some: { userId: 'u-dev' } } },
              ],
            },
          ],
        },
      }),
    );
  });
});
