import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateProjectDto } from './create-project.dto.js';

const CLIENT_ID = '550e8400-e29b-41d4-a716-446655440000';
const TEAM_LEAD_ID = '550e8400-e29b-41d4-a716-446655440001';
const MEMBER_ID = '550e8400-e29b-41d4-a716-446655440002';

async function errorsOf(payload: Record<string, unknown>): Promise<string[]> {
  const dto = plainToInstance(CreateProjectDto, payload);
  const errors = await validate(dto, { whitelist: true, forbidNonWhitelisted: true });
  return errors.map((error) => error.property);
}

describe('CreateProjectDto', () => {
  it('accepts the required fields only (name, clientId, teamLeadId)', async () => {
    await expect(
      errorsOf({
        name: 'Plateforme ProjectFlow',
        clientId: CLIENT_ID,
        teamLeadId: TEAM_LEAD_ID,
      }),
    ).resolves.toEqual([]);
  });

  it('rejects creation when clientId is missing', async () => {
    await expect(
      errorsOf({
        name: 'Plateforme ProjectFlow',
        teamLeadId: TEAM_LEAD_ID,
      }),
    ).resolves.toContain('clientId');
  });

  it.each(['name', 'clientId', 'teamLeadId'])('rejects missing %s', async (field) => {
    const payload: Record<string, unknown> = {
      name: 'Plateforme ProjectFlow',
      clientId: CLIENT_ID,
      teamLeadId: TEAM_LEAD_ID,
    };
    delete payload[field];
    await expect(errorsOf(payload)).resolves.toContain(field);
  });

  it('rejects a blank name', async () => {
    await expect(
      errorsOf({
        name: '   ',
        clientId: CLIENT_ID,
        teamLeadId: TEAM_LEAD_ID,
      }),
    ).resolves.toContain('name');
  });

  it.each([
    ['budget', 0],
    ['budget', -500],
    ['priority', 'URGENT'],
    ['status', 'INCONNU'],
    ['gitUrl', 'not-a-url'],
    ['startDate', 'invalid-date'],
    ['deadline', 'invalid-date'],
    ['clientId', 'not-a-uuid'],
    ['teamLeadId', 'not-a-uuid'],
  ])('rejects invalid %s (%s)', async (field, value) => {
    await expect(
      errorsOf({
        name: 'Plateforme ProjectFlow',
        clientId: CLIENT_ID,
        teamLeadId: TEAM_LEAD_ID,
        [field]: value,
      }),
    ).resolves.toContain(field);
  });

  it('accepts a complete valid payload with Salmen status and technologies', async () => {
    const dto = plainToInstance(CreateProjectDto, {
      name: '  Plateforme ProjectFlow  ',
      clientId: CLIENT_ID,
      teamLeadId: TEAM_LEAD_ID,
      description: 'Gestion du cycle de vie des projets.',
      objectives: 'Livrer le MVP.',
      startDate: '2026-12-21',
      deadline: '2027-02-01',
      budget: 5000,
      priority: 'HAUTE',
      status: 'PROPOSITION',
      technologies: ['Next.js', ' NestJS ', 'Next.js', ''],
      gitUrl: 'https://github.com/revenger101/ProjectFlow',
      memberIds: [MEMBER_ID],
    });

    await expect(validate(dto, { whitelist: true, forbidNonWhitelisted: true })).resolves.toEqual(
      [],
    );
    expect(dto.name).toBe('Plateforme ProjectFlow');
    expect(dto.technologies).toEqual(['Next.js', 'NestJS']);
  });
});
