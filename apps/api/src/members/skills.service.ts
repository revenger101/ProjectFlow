import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateSkillDto } from './dto/create-skill.dto.js';
import { UpdateSkillDto } from './dto/update-skill.dto.js';

const SKILL_SELECT = { id: true, name: true, category: true } satisfies Prisma.SkillSelect;

const NAME_TAKEN = 'Une compétence avec ce nom existe déjà';
const NOT_FOUND = 'Compétence introuvable';

@Injectable()
export class SkillsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.skill.findMany({
      select: SKILL_SELECT,
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
    });
  }

  async findOne(id: string) {
    const skill = await this.prisma.skill.findUnique({ where: { id }, select: SKILL_SELECT });
    if (!skill) throw new NotFoundException(NOT_FOUND);
    return skill;
  }

  async create(dto: CreateSkillDto) {
    const existing = await this.prisma.skill.findUnique({
      where: { name: dto.name },
      select: { id: true },
    });
    if (existing) throw new ConflictException(NAME_TAKEN);

    try {
      return await this.prisma.skill.create({
        data: { name: dto.name, category: dto.category || null },
        select: SKILL_SELECT,
      });
    } catch (e) {
      if (this.isPrismaError(e, 'P2002')) throw new ConflictException(NAME_TAKEN);
      throw e;
    }
  }

  async update(id: string, dto: UpdateSkillDto) {
    if (dto.name) {
      const sameName = await this.prisma.skill.findUnique({
        where: { name: dto.name },
        select: { id: true },
      });
      if (sameName && sameName.id !== id) throw new ConflictException(NAME_TAKEN);
    }

    try {
      return await this.prisma.skill.update({
        where: { id },
        data: {
          name: dto.name,
          category: dto.category === undefined ? undefined : dto.category || null,
        },
        select: SKILL_SELECT,
      });
    } catch (e) {
      if (this.isPrismaError(e, 'P2025')) throw new NotFoundException(NOT_FOUND);
      if (this.isPrismaError(e, 'P2002')) throw new ConflictException(NAME_TAKEN);
      throw e;
    }
  }

  /** Refuse la suppression d'une compétence encore utilisée par des membres. */
  async remove(id: string): Promise<void> {
    await this.findOne(id);

    const usedBy = await this.prisma.memberSkill.count({ where: { skillId: id } });
    if (usedBy > 0) {
      throw new ConflictException(
        `Cette compétence est utilisée par ${usedBy} membre${usedBy > 1 ? 's' : ''} : retirez-la de leurs profils avant de la supprimer`,
      );
    }

    await this.prisma.skill.delete({ where: { id } });
  }

  private isPrismaError(e: unknown, code: string) {
    return e instanceof Prisma.PrismaClientKnownRequestError && e.code === code;
  }
}
