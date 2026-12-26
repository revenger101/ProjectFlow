import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CDC_SECTIONS, emptySections, isSectionKey } from './cdc-sections.js';
import { CreateCdcVersionDto } from './dto/create-cdc-version.dto.js';
import { CreateCdcDto } from './dto/create-cdc.dto.js';

const NOT_FOUND = 'CDC introuvable';
const VERSION_NOT_FOUND = 'Version du CDC introuvable';
const UNKNOWN_SECTION = 'Section inconnue';

const AUTHOR_SELECT = {
  id: true,
  firstName: true,
  lastName: true,
  email: true,
} as const;

@Injectable()
export class CdcService {
  constructor(private readonly prisma: PrismaService) {}

  /** Creates a CDC with every section empty. No version is created. */
  create(projectId: string, dto: CreateCdcDto, authorId: string) {
    return this.prisma.cdc.create({
      data: {
        projectId,
        clientId: dto.clientId,
        title: dto.title,
        authorId,
        draftSections: emptySections(),
      },
    });
  }

  /** The most recent CDC of a project. */
  async findByProject(projectId: string) {
    const cdc = await this.prisma.cdc.findFirst({
      where: { projectId },
      orderBy: { createdAt: 'desc' },
    });
    if (!cdc) throw new NotFoundException(NOT_FOUND);
    return { ...cdc, template: CDC_SECTIONS };
  }

  async findOne(id: string) {
    const cdc = await this.prisma.cdc.findUnique({ where: { id } });
    if (!cdc) throw new NotFoundException(NOT_FOUND);
    // The template lets the front end draw the table of contents with the labels.
    return { ...cdc, template: CDC_SECTIONS };
  }

  /** Autosave: updates one section of the draft. It never creates a version. */
  async saveSection(id: string, key: string, content: string) {
    if (!isSectionKey(key)) throw new BadRequestException(UNKNOWN_SECTION);

    const cdc = await this.prisma.cdc.findUnique({
      where: { id },
      select: { draftSections: true },
    });
    if (!cdc) throw new NotFoundException(NOT_FOUND);

    const draft = {
      ...(cdc.draftSections as Record<string, string>),
      [key]: content,
    };
    const saved = await this.prisma.cdc.update({
      where: { id },
      data: { draftSections: draft },
      select: { id: true, updatedAt: true },
    });
    return { id: saved.id, savedAt: saved.updatedAt };
  }

  /**
   * Freezes the current draft into a new immutable version with the next sequential number.
   * Increments currentVersionNumber atomically inside a transaction to avoid gaps or duplicates.
   */
  async createVersion(cdcId: string, dto: CreateCdcVersionDto, authorId: string) {
    const comment = dto.comment?.trim() || null;

    return this.prisma.$transaction(async (tx) => {
      const cdc = await tx.cdc.findUnique({
        where: { id: cdcId },
        select: { id: true, draftSections: true },
      });
      if (!cdc) throw new NotFoundException(NOT_FOUND);

      const updated = await tx.cdc.update({
        where: { id: cdcId },
        data: { currentVersionNumber: { increment: 1 } },
        select: { currentVersionNumber: true },
      });

      const snapshot = {
        ...(cdc.draftSections as Record<string, string>),
      } as Prisma.InputJsonValue;

      const version = await tx.cdcVersion.create({
        data: {
          cdcId,
          number: updated.currentVersionNumber,
          sections: snapshot,
          authorId,
          comment,
        },
        include: { author: { select: AUTHOR_SELECT } },
      });

      return { ...version, isCurrent: true };
    });
  }

  /** Lists all versions of a CDC, newest first, marking the current version. */
  async listVersions(cdcId: string) {
    const cdc = await this.prisma.cdc.findUnique({
      where: { id: cdcId },
      select: { id: true, currentVersionNumber: true },
    });
    if (!cdc) throw new NotFoundException(NOT_FOUND);

    const versions = await this.prisma.cdcVersion.findMany({
      where: { cdcId },
      orderBy: { number: 'desc' },
      select: {
        id: true,
        cdcId: true,
        number: true,
        authorId: true,
        author: { select: AUTHOR_SELECT },
        comment: true,
        createdAt: true,
      },
    });

    return versions.map((version) => ({
      ...version,
      isCurrent: version.number === cdc.currentVersionNumber,
    }));
  }

  /** Returns a single frozen version snapshot in read-only mode. */
  async findVersion(versionId: string) {
    const version = await this.prisma.cdcVersion.findUnique({
      where: { id: versionId },
      include: {
        author: { select: AUTHOR_SELECT },
        cdc: { select: { title: true, currentVersionNumber: true } },
      },
    });
    if (!version) throw new NotFoundException(VERSION_NOT_FOUND);

    const { cdc, ...rest } = version;
    return {
      ...rest,
      cdcTitle: cdc.title,
      isCurrent: rest.number === cdc.currentVersionNumber,
      template: CDC_SECTIONS,
    };
  }
}