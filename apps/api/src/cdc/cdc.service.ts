import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CDC_SECTIONS, emptySections, isSectionKey } from './cdc-sections.js';
import { CreateCdcDto } from './dto/create-cdc.dto.js';

const NOT_FOUND = 'CDC introuvable';
const UNKNOWN_SECTION = 'Section inconnue';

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
}