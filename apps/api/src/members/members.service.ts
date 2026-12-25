import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { RoleCode } from '@projectflow/shared';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { QueryMembersDto } from './dto/query-members.dto.js';
import { UpdateMemberProfileDto } from './dto/update-member-profile.dto.js';

/**
 * Rôles qui ne sont pas des « membres de l'équipe » : ils n'ont pas de profil
 * de compétences. À ajuster si le Product Owner en décide autrement.
 */
const NON_MEMBER_ROLES: RoleCode[] = ['CLIENT', 'SUPER_ADMIN'];

const MEMBER_SELECT = {
  id: true,
  firstName: true,
  lastName: true,
  email: true,
  avatarUrl: true,
  role: { select: { id: true, code: true, label: true } },
  memberProfile: {
    select: {
      pole: true,
      weeklyHours: true,
      bio: true,
      skills: {
        select: { level: true, skill: { select: { id: true, name: true, category: true } } },
        orderBy: { skill: { name: 'asc' } },
      },
    },
  },
} satisfies Prisma.UserSelect;

type MemberRow = Prisma.UserGetPayload<{ select: typeof MEMBER_SELECT }>;

export type MemberDto = {
  /** Identifiant de l'utilisateur (c'est aussi l'identifiant utilisé dans /members/:id/profile). */
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl: string | null;
  role: { id: string; code: string; label: string };
  profile: {
    pole: string | null;
    weeklyHours: number;
    bio: string | null;
    skills: { skillId: string; name: string; category: string | null; level: number }[];
  };
};

/** Un membre sans profil renvoie un profil vide (jamais d'erreur 404 pour ça). */
export function toMemberDto(row: MemberRow): MemberDto {
  const profile = row.memberProfile;
  return {
    id: row.id,
    firstName: row.firstName,
    lastName: row.lastName,
    email: row.email,
    avatarUrl: row.avatarUrl,
    role: row.role,
    profile: {
      pole: profile?.pole ?? null,
      weeklyHours: profile?.weeklyHours ?? 0,
      bio: profile?.bio ?? null,
      skills: (profile?.skills ?? []).map((s) => ({
        skillId: s.skill.id,
        name: s.skill.name,
        category: s.skill.category,
        level: s.level,
      })),
    },
  };
}

const NOT_A_MEMBER = 'Membre introuvable';

@Injectable()
export class MembersService {
  constructor(private readonly prisma: PrismaService) {}

  /** Membres actifs avec leurs compétences et leur disponibilité. */
  async findAll(query: QueryMembersDto): Promise<MemberDto[]> {
    const { skillId, search } = query;

    const where: Prisma.UserWhereInput = {
      isActive: true,
      role: { is: { code: { notIn: [...NON_MEMBER_ROLES] } } },
      ...(search && {
        OR: [
          { firstName: { contains: search, mode: 'insensitive' } },
          { lastName: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
        ],
      }),
      ...(skillId && {
        memberProfile: { is: { skills: { some: { skillId } } } },
      }),
    };

    const rows = await this.prisma.user.findMany({
      where,
      select: MEMBER_SELECT,
      orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }],
    });
    return rows.map(toMemberDto);
  }

  async getProfile(userId: string): Promise<MemberDto> {
    const row = await this.prisma.user.findFirst({
      where: { id: userId, role: { is: { code: { notIn: [...NON_MEMBER_ROLES] } } } },
      select: MEMBER_SELECT,
    });
    if (!row) throw new NotFoundException(NOT_A_MEMBER);
    return toMemberDto(row);
  }

  /**
   * Crée le profil au premier appel, puis le met à jour.
   * `skills`, s'il est fourni, REMPLACE toutes les compétences du membre.
   */
  async updateProfile(userId: string, dto: UpdateMemberProfileDto): Promise<MemberDto> {
    const member = await this.prisma.user.findFirst({
      where: { id: userId, role: { is: { code: { notIn: [...NON_MEMBER_ROLES] } } } },
      select: { id: true },
    });
    if (!member) throw new NotFoundException(NOT_A_MEMBER);

    if (dto.skills && dto.skills.length > 0) {
      const ids = dto.skills.map((s) => s.skillId);
      const found = await this.prisma.skill.findMany({
        where: { id: { in: ids } },
        select: { id: true },
      });
      if (found.length !== ids.length) {
        throw new BadRequestException('Une ou plusieurs compétences sont introuvables');
      }
    }

    // Chaîne vide = effacer la valeur
    const pole = dto.pole === undefined ? undefined : dto.pole || null;
    const bio = dto.bio === undefined ? undefined : dto.bio || null;

    await this.prisma.$transaction(async (tx) => {
      const profile = await tx.memberProfile.upsert({
        where: { userId },
        create: { userId, pole, bio, weeklyHours: dto.weeklyHours ?? 0 },
        update: { pole, bio, weeklyHours: dto.weeklyHours },
        select: { id: true },
      });

      if (dto.skills) {
        await tx.memberSkill.deleteMany({ where: { memberProfileId: profile.id } });
        if (dto.skills.length > 0) {
          await tx.memberSkill.createMany({
            data: dto.skills.map((s) => ({
              memberProfileId: profile.id,
              skillId: s.skillId,
              level: s.level,
            })),
          });
        }
      }
    });

    return this.getProfile(userId);
  }
}
